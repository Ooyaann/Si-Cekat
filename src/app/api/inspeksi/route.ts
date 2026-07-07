import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { inspeksiCreateSchema, inspeksiListQuerySchema } from '@/lib/validators/inspeksi';
import { nilaiInspeksi } from '@/lib/inspeksi/scoring';
import { ITEM_BY_KODE, isKondisiOk } from '@/lib/inspeksi/form-items';
import { getSettings } from '@/lib/settings';
import { nomorInspeksiBerikutnya, denganRetryKodeUnik } from '@/lib/kode';
import { catatAudit } from '@/lib/audit';
import { kirimPushKeAdmin } from '@/lib/push';

/**
 * GET /api/inspeksi — daftar inspeksi (paginasi).
 * Admin melihat semua; supir hanya miliknya sendiri.
 */
export const GET = handleApi(async (req) => {
  const session = await requireAuth();
  const url = new URL(req.url);
  const query = inspeksiListQuerySchema.parse(Object.fromEntries(url.searchParams));

  const where = {
    // Supir dikunci ke datanya sendiri, apa pun parameter yang dikirim
    ...(session.role === 'SUPIR' ? { supirId: session.supirId } : {}),
    ...(session.role === 'ADMIN' && query.supirId ? { supirId: query.supirId } : {}),
    ...(query.kendaraanId ? { kendaraanId: query.kendaraanId } : {}),
    ...(query.status ? { statusFinal: query.status } : {}),
    ...(query.dari || query.sampai
      ? { tanggal: { ...(query.dari ? { gte: query.dari } : {}), ...(query.sampai ? { lte: query.sampai } : {}) } }
      : {}),
    ...(query.q
      ? {
          OR: [
            { nomor: { contains: query.q, mode: 'insensitive' as const } },
            { kendaraan: { nomorPolisi: { contains: query.q, mode: 'insensitive' as const } } },
            { kendaraan: { namaPO: { contains: query.q, mode: 'insensitive' as const } } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    db.inspeksi.count({ where }),
    db.inspeksi.findMany({
      where,
      orderBy: query.sort === 'skor' ? { skorPersen: query.arah } : { waktuSubmit: query.arah },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: {
        id: true,
        nomor: true,
        tanggal: true,
        waktuSubmit: true,
        durasiDetik: true,
        lokasiTipe: true,
        lokasiNama: true,
        statusFinal: true,
        sanksi: true,
        skorPersen: true,
        supir: { select: { id: true, kode: true, user: { select: { nama: true } } } },
        kendaraan: {
          select: { id: true, kode: true, nomorPolisi: true, namaPO: true, merk: true, model: true, tahun: true },
        },
      },
    }),
  ]);

  return jsonOk({
    rows,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  });
});

/**
 * POST /api/inspeksi — supir mengirim hasil ramp check.
 * Status, sanksi, dan skor dihitung DI SINI (server) memakai pengaturan dari DB;
 * apa pun yang dihitung client diabaikan.
 */
export const POST = handleApi(async (req) => {
  const session = await requireAuth('SUPIR');
  const input = inspeksiCreateSchema.parse(await readJson(req));

  const [supir, kendaraan, settings] = await Promise.all([
    db.supir.findUnique({ where: { id: session.supirId }, select: { id: true, status: true } }),
    db.kendaraan.findUnique({
      where: { id: input.kendaraanId },
      select: { id: true, status: true, trayek: true, jenisAngkutan: true, nomorPolisi: true },
    }),
    getSettings(),
  ]);

  if (!supir || supir.status !== 'AKTIF') {
    throw new ApiError(403, 'Akun supir tidak aktif');
  }
  if (!kendaraan) throw new ApiError(404, 'Kendaraan tidak ditemukan');
  if (kendaraan.status === 'NONAKTIF') {
    throw new ApiError(409, 'Kendaraan berstatus nonaktif — tidak bisa diinspeksi');
  }
  if (kendaraan.status === 'DITAHAN') {
    // Bus ditahan hanya boleh diinspeksi ULANG (verifikasi) bila seluruh
    // perbaikannya sudah ditandai selesai
    const perbaikanMenunggu = await db.perbaikan.count({
      where: { kendaraanId: kendaraan.id, status: 'MENUNGGU' },
    });
    if (perbaikanMenunggu > 0) {
      throw new ApiError(
        409,
        'Kendaraan sedang ditahan menunggu perbaikan — hubungi petugas admin',
      );
    }
  }

  // Waktu & durasi dihitung server (client hanya memberi tahu kapan form dibuka)
  const waktuSubmit = new Date();
  if (input.waktuMulai.getTime() > waktuSubmit.getTime()) {
    throw new ApiError(400, 'Waktu mulai tidak boleh di masa depan');
  }
  const durasiDetik = Math.min(
    Math.floor((waktuSubmit.getTime() - input.waktuMulai.getTime()) / 1000),
    24 * 60 * 60,
  );

  const hasil = nilaiInspeksi(input.items, {
    batasSkorLayak: settings.batasSkorLayak,
    itemKritis: settings.itemKritis,
  });

  const tanggal = new Date(waktuSubmit.toISOString().slice(0, 10));

  const inspeksi = await denganRetryKodeUnik(async () => {
    const nomor = await nomorInspeksiBerikutnya(waktuSubmit);
    return db.$transaction(async (tx) => {
      const createdInspeksi = await tx.inspeksi.create({
        data: {
          nomor,
          supirId: supir.id,
          kendaraanId: kendaraan.id,
          tanggal,
          waktuMulai: input.waktuMulai,
          waktuSubmit,
          durasiDetik,
          lokasiTipe: input.lokasiTipe,
          lokasiNama: input.lokasiNama,
          catatan: input.catatan,
          tandaTangan: input.tandaTangan,
          snapshotTrayek: kendaraan.trayek,
          snapshotJenisAngkutan: kendaraan.jenisAngkutan,
          statusFinal: hasil.statusFinal,
          sanksi: hasil.sanksi,
          skorPersen: hasil.skorPersen,
          items: {
            create: input.items.map((isian) => {
              const master = ITEM_BY_KODE.get(isian.kode)!;
              return {
                itemKode: isian.kode,
                seksi: master.seksi,
                ok: isKondisiOk(master.tipe, isian.kondisi),
                kondisi: isian.kondisi,
                detailKanan: isian.detailKanan,
                detailKiri: isian.detailKiri,
                keterangan: isian.keterangan,
              };
            }),
          },
        },
        select: {
          id: true,
          nomor: true,
          statusFinal: true,
          sanksi: true,
          skorPersen: true,
          waktuSubmit: true,
          durasiDetik: true,
        },
      });

      // 1. Jika TIDAK_LAYAK, tahan kendaraan. Sebaliknya, kendaraan DITAHAN
      //    yang lulus inspeksi ulang (bukan TIDAK_LAYAK) dibebaskan kembali.
      if (hasil.statusFinal === 'TIDAK_LAYAK') {
        await tx.kendaraan.update({
          where: { id: kendaraan.id },
          data: { status: 'DITAHAN' },
        });
      } else if (kendaraan.status === 'DITAHAN') {
        await tx.kendaraan.update({
          where: { id: kendaraan.id },
          data: { status: 'AKTIF' },
        });
      }

      // 2. Buat log perbaikan otomatis untuk item bermasalah
      if (hasil.itemBermasalah.length > 0) {
        await tx.perbaikan.createMany({
          data: hasil.itemBermasalah.map((item) => ({
            kendaraanId: kendaraan.id,
            inspeksiId: createdInspeksi.id,
            itemKode: item.kode,
            deskripsi: `${item.label} bermasalah pada inspeksi ${nomor}`,
            status: 'MENUNGGU',
          })),
        });
      }

      return createdInspeksi;
    });
  });

  await catatAudit({
    userId: session.id,
    aksi: 'CREATE',
    entitas: 'inspeksi',
    entitasId: inspeksi.id,
    detail: {
      nomor: inspeksi.nomor,
      kendaraan: kendaraan.nomorPolisi,
      status: hasil.statusFinal,
      skor: hasil.skorPersen,
    },
  });

  // Push ke perangkat admin/petugas saat armada dinyatakan tidak layak
  if (hasil.statusFinal === 'TIDAK_LAYAK') {
    await kirimPushKeAdmin({
      judul: 'Armada Tidak Layak Jalan',
      pesan: `Bus ${kendaraan.nomorPolisi} (${session.nama}) TIDAK LAYAK — ${inspeksi.nomor}, skor ${hasil.skorPersen}%.`,
      href: `/admin/inspeksi/${inspeksi.id}`,
    });
  }

  return jsonOk({ ...inspeksi, itemBermasalah: hasil.itemBermasalah }, { status: 201 });
});
