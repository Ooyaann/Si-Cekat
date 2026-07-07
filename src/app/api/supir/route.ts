import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { hashPassword } from '@/lib/auth/password';
import { supirCreateSchema } from '@/lib/validators/supir';
import { kodeSupirBerikutnya, denganRetryKodeUnik } from '@/lib/kode';
import { catatAudit } from '@/lib/audit';

const SELECT_SUPIR = {
  id: true,
  kode: true,
  nomorSIM: true,
  tipeSIM: true,
  masaBerlakuSIM: true,
  tanggalLahir: true,
  telepon: true,
  alamat: true,
  status: true,
  user: { select: { nama: true, username: true } },
  kendaraanAktif: { select: { id: true, kode: true, nomorPolisi: true, namaPO: true } },
  _count: { select: { inspeksi: true } },
} as const;

/** GET /api/supir — daftar supir (admin). ?q= cari nama/kode/SIM, ?status= */
export const GET = handleApi(async (req) => {
  await requireAuth(AREA_ADMIN);
  const url = new URL(req.url);
  const q = url.searchParams.get('q')?.trim();
  const status = url.searchParams.get('status');

  const rows = await db.supir.findMany({
    where: {
      ...(status === 'AKTIF' || status === 'NONAKTIF' ? { status } : {}),
      ...(q
        ? {
            OR: [
              { kode: { contains: q, mode: 'insensitive' } },
              { nomorSIM: { contains: q } },
              { user: { nama: { contains: q, mode: 'insensitive' } } },
            ],
          }
        : {}),
    },
    select: SELECT_SUPIR,
    orderBy: { kode: 'asc' },
  });

  return jsonOk(rows);
});

/** POST /api/supir — daftarkan supir baru beserta akun loginnya (admin). */
export const POST = handleApi(async (req) => {
  const session = await requireAuth(AREA_ADMIN);
  const input = supirCreateSchema.parse(await readJson(req));

  if (input.kendaraanAktifId) {
    const kendaraan = await db.kendaraan.findUnique({ where: { id: input.kendaraanAktifId } });
    if (!kendaraan) throw new ApiError(404, 'Kendaraan yang ditugaskan tidak ditemukan');
  }

  const passwordHash = await hashPassword(input.pin);

  const supir = await denganRetryKodeUnik(async () => {
    const kode = await kodeSupirBerikutnya();
    return db.supir.create({
      data: {
        kode,
        nomorSIM: input.nomorSIM,
        tipeSIM: input.tipeSIM,
        masaBerlakuSIM: input.masaBerlakuSIM,
        tanggalLahir: input.tanggalLahir ?? undefined,
        telepon: input.telepon ?? undefined,
        alamat: input.alamat ?? undefined,
        status: input.status ?? 'AKTIF',
        ...(input.kendaraanAktifId
          ? { kendaraanAktif: { connect: { id: input.kendaraanAktifId } } }
          : {}),
        user: {
          create: {
            username: kode,
            passwordHash,
            role: 'SUPIR',
            nama: input.nama,
          },
        },
      },
      select: SELECT_SUPIR,
    });
  });

  await catatAudit({
    userId: session.id,
    aksi: 'CREATE',
    entitas: 'supir',
    entitasId: supir.id,
    detail: { kode: supir.kode, nama: input.nama },
  });

  return jsonOk(supir, { status: 201 });
});
