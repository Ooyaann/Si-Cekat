import { db } from '@/lib/db';
import { handleApi, jsonOk } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { getSettings } from '@/lib/settings';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

/**
 * GET /api/laporan/statistik?hari=30 — KPI dashboard admin.
 * Semua agregasi dihitung database, bukan di browser.
 */
export const GET = handleApi(async (req) => {
  await requireAuth(AREA_ADMIN);
  const url = new URL(req.url);
  const hariParam = Number(url.searchParams.get('hari') ?? 30);
  const hari = [7, 30, 90, 365].includes(hariParam) ? hariParam : 30;

  const mulai = new Date(Date.now() - hari * MS_PER_HARI);
  const mulaiTanggal = new Date(mulai.toISOString().slice(0, 10));
  const settings = await getSettings();
  const batasDokumen = new Date(Date.now() + settings.ambangDokumenHari * MS_PER_HARI);
  const hariIni = new Date(new Date().toISOString().slice(0, 10));

  const [
    totalInspeksi,
    perStatus,
    rataSkor,
    trenHarian,
    totalKendaraan,
    kendaraanAktif,
    totalSupir,
    supirAktif,
    dokumenSegeraHabis,
    dokumenKedaluwarsa,
    perbaikanMenunggu,
    inspeksiHariIni,
  ] = await Promise.all([
    db.inspeksi.count({ where: { tanggal: { gte: mulaiTanggal } } }),
    db.inspeksi.groupBy({
      by: ['statusFinal'],
      where: { tanggal: { gte: mulaiTanggal } },
      _count: { _all: true },
    }),
    db.inspeksi.aggregate({
      where: { tanggal: { gte: mulaiTanggal } },
      _avg: { skorPersen: true },
    }),
    db.inspeksi.groupBy({
      by: ['tanggal', 'statusFinal'],
      where: { tanggal: { gte: mulaiTanggal } },
      _count: { _all: true },
      orderBy: { tanggal: 'asc' },
    }),
    db.kendaraan.count(),
    db.kendaraan.count({ where: { status: 'AKTIF' } }),
    db.supir.count(),
    db.supir.count({ where: { status: 'AKTIF' } }),
    db.dokumenKendaraan.count({
      where: {
        berlakuSampai: { gt: new Date(), lte: batasDokumen },
        kendaraan: { status: { not: 'NONAKTIF' } },
      },
    }),
    db.dokumenKendaraan.count({
      where: { berlakuSampai: { lte: new Date() }, kendaraan: { status: { not: 'NONAKTIF' } } },
    }),
    db.perbaikan.count({ where: { status: 'MENUNGGU' } }),
    db.inspeksi.count({ where: { tanggal: hariIni } }),
  ]);

  const statusCount = { LAYAK: 0, PERINGATAN: 0, TIDAK_LAYAK: 0 };
  for (const row of perStatus) {
    statusCount[row.statusFinal] = row._count._all;
  }

  // Bentuk ulang tren jadi satu baris per tanggal
  const trenMap = new Map<string, { tanggal: string; LAYAK: number; PERINGATAN: number; TIDAK_LAYAK: number }>();
  for (const row of trenHarian) {
    const key = row.tanggal.toISOString().slice(0, 10);
    const entry = trenMap.get(key) ?? { tanggal: key, LAYAK: 0, PERINGATAN: 0, TIDAK_LAYAK: 0 };
    entry[row.statusFinal] = row._count._all;
    trenMap.set(key, entry);
  }

  return jsonOk({
    periodeHari: hari,
    inspeksi: {
      total: totalInspeksi,
      hariIni: inspeksiHariIni,
      layak: statusCount.LAYAK,
      peringatan: statusCount.PERINGATAN,
      tidakLayak: statusCount.TIDAK_LAYAK,
      rataSkor: Math.round(rataSkor._avg.skorPersen ?? 0),
    },
    tren: Array.from(trenMap.values()),
    armada: { total: totalKendaraan, aktif: kendaraanAktif },
    supir: { total: totalSupir, aktif: supirAktif },
    dokumen: { segeraHabis: dokumenSegeraHabis, kedaluwarsa: dokumenKedaluwarsa },
    perbaikan: { menunggu: perbaikanMenunggu },
  });
});
