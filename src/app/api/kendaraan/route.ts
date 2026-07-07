import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { kendaraanCreateSchema } from '@/lib/validators/kendaraan';
import { kodeKendaraanBerikutnya, denganRetryKodeUnik } from '@/lib/kode';
import { catatAudit } from '@/lib/audit';

const JENIS_DOKUMEN = ['STUK', 'KP_REGULER', 'KP_CADANGAN', 'ASURANSI'] as const;

/**
 * GET /api/kendaraan — daftar armada.
 * Admin: semua; Supir: hanya untuk memilih kendaraan (data ringkas, status AKTIF).
 * Query: ?q= (plat/PO/merk), ?status=, ?tahun=
 */
export const GET = handleApi(async (req) => {
  const session = await requireAuth();
  const url = new URL(req.url);
  const q = url.searchParams.get('q')?.trim();
  const status = url.searchParams.get('status');
  const tahun = url.searchParams.get('tahun');

  if (session.role === 'SUPIR') {
    const rows = await db.kendaraan.findMany({
      // AKTIF + bus DITAHAN yang seluruh perbaikannya selesai (siap
      // diinspeksi ulang sebagai verifikasi)
      where: {
        OR: [
          { status: 'AKTIF' },
          { status: 'DITAHAN', perbaikan: { none: { status: 'MENUNGGU' } } },
        ],
      },
      select: {
        id: true,
        kode: true,
        status: true,
        nomorPolisi: true,
        namaPO: true,
        merk: true,
        model: true,
        tahun: true,
        kapasitas: true,
        jenisAngkutan: true,
        trayek: true,
        dokumen: { select: { jenis: true, nomor: true, berlakuSampai: true } },
      },
      orderBy: { kode: 'asc' },
    });
    return jsonOk(rows);
  }

  const rows = await db.kendaraan.findMany({
    where: {
      ...(status === 'AKTIF' || status === 'NONAKTIF' ? { status } : {}),
      ...(tahun && /^\d{4}$/.test(tahun) ? { tahun: Number(tahun) } : {}),
      ...(q
        ? {
            OR: [
              { nomorPolisi: { contains: q, mode: 'insensitive' } },
              { namaPO: { contains: q, mode: 'insensitive' } },
              { merk: { contains: q, mode: 'insensitive' } },
              { model: { contains: q, mode: 'insensitive' } },
              { kode: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      dokumen: true,
      supirAktif: { select: { id: true, kode: true, user: { select: { nama: true } } } },
      _count: { select: { inspeksi: true } },
    },
    orderBy: { kode: 'asc' },
  });

  return jsonOk(rows);
});

/** POST /api/kendaraan — daftarkan armada baru + dokumennya (admin). */
export const POST = handleApi(async (req) => {
  const session = await requireAuth(AREA_ADMIN);
  const input = kendaraanCreateSchema.parse(await readJson(req));

  const kendaraan = await denganRetryKodeUnik(async () => {
    const kode = await kodeKendaraanBerikutnya();
    return db.kendaraan.create({
      data: {
        kode,
        nomorPolisi: input.nomorPolisi,
        namaPO: input.namaPO,
        merk: input.merk,
        model: input.model,
        tahun: input.tahun,
        kapasitas: input.kapasitas,
        jenisAngkutan: input.jenisAngkutan,
        trayek: input.trayek ?? undefined,
        lokasiPool: input.lokasiPool ?? undefined,
        status: input.status ?? 'AKTIF',
        dokumen: {
          create: JENIS_DOKUMEN.filter((jenis) => input.dokumen?.[jenis]).map((jenis) => ({
            jenis,
            nomor: input.dokumen![jenis]!.nomor ?? undefined,
            berlakuSampai: input.dokumen![jenis]!.berlakuSampai ?? undefined,
          })),
        },
      },
      include: { dokumen: true },
    });
  });

  await catatAudit({
    userId: session.id,
    aksi: 'CREATE',
    entitas: 'kendaraan',
    entitasId: kendaraan.id,
    detail: { kode: kendaraan.kode, nomorPolisi: kendaraan.nomorPolisi },
  });

  return jsonOk(kendaraan, { status: 201 });
});
