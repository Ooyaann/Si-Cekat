import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';

const rekapQuerySchema = z.object({
  dari: z.coerce.date().optional(),
  sampai: z.coerce.date().optional(),
  status: z.enum(['LAYAK', 'PERINGATAN', 'TIDAK_LAYAK']).optional(),
  namaPO: z.string().trim().max(100).optional(),
  merk: z.string().trim().max(60).optional(),
  tahun: z.coerce.number().int().optional(),
  supirId: z.string().optional(),
});

const MS_PER_HARI = 1000 * 60 * 60 * 24;
const MAKS_BARIS = 2000;

/**
 * GET /api/laporan/rekap — data mentah laporan berkala (admin).
 * Setiap baris memuat status 31 parameter uji individual — sumber tabel
 * rekapitulasi dan ekspor Excel/CSV. Default: 30 hari terakhir.
 */
export const GET = handleApi(async (req) => {
  await requireAuth(AREA_ADMIN);
  const url = new URL(req.url);
  const query = rekapQuerySchema.parse(Object.fromEntries(url.searchParams));

  const dari = query.dari ?? new Date(Date.now() - 30 * MS_PER_HARI);

  const rows = await db.inspeksi.findMany({
    where: {
      tanggal: { gte: dari, ...(query.sampai ? { lte: query.sampai } : {}) },
      ...(query.status ? { statusFinal: query.status } : {}),
      ...(query.supirId ? { supirId: query.supirId } : {}),
      kendaraan: {
        ...(query.namaPO ? { namaPO: { contains: query.namaPO, mode: 'insensitive' } } : {}),
        ...(query.merk ? { merk: { contains: query.merk, mode: 'insensitive' } } : {}),
        ...(query.tahun ? { tahun: query.tahun } : {}),
      },
    },
    orderBy: [{ tanggal: 'asc' }, { nomor: 'asc' }],
    take: MAKS_BARIS,
    select: {
      id: true,
      nomor: true,
      tanggal: true,
      waktuSubmit: true,
      durasiDetik: true,
      lokasiTipe: true,
      lokasiNama: true,
      snapshotTrayek: true,
      snapshotJenisAngkutan: true,
      statusFinal: true,
      sanksi: true,
      skorPersen: true,
      catatan: true,
      supir: { select: { kode: true, nomorSIM: true, user: { select: { nama: true } } } },
      kendaraan: {
        select: { kode: true, nomorPolisi: true, namaPO: true, merk: true, model: true, tahun: true },
      },
      items: { select: { itemKode: true, ok: true, kondisi: true, detailKanan: true, detailKiri: true } },
    },
  });

  // Ubah daftar item jadi peta {kode: ok} agar ringan dirender/diekspor
  const data = rows.map(({ items, ...row }) => ({
    ...row,
    itemStatus: Object.fromEntries(items.map((item) => [item.itemKode, item.ok])),
  }));

  return jsonOk({ rows: data, terpotong: rows.length === MAKS_BARIS });
});
