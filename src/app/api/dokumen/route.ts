import { db } from '@/lib/db';
import { handleApi, jsonOk } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { getSettings } from '@/lib/settings';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

type StatusDokumen = 'AKTIF' | 'SEGERA_HABIS' | 'KEDALUWARSA' | 'BELUM_DIISI';

function statusDokumen(berlakuSampai: Date | null, ambangHari: number): { sisaHari: number | null; status: StatusDokumen } {
  if (!berlakuSampai) return { sisaHari: null, status: 'BELUM_DIISI' };
  const sisaHari = Math.ceil((berlakuSampai.getTime() - Date.now()) / MS_PER_HARI);
  if (sisaHari <= 0) return { sisaHari, status: 'KEDALUWARSA' };
  if (sisaHari <= ambangHari) return { sisaHari, status: 'SEGERA_HABIS' };
  return { sisaHari, status: 'AKTIF' };
}

/**
 * GET /api/dokumen — pelacak masa berlaku dokumen (admin):
 * seluruh dokumen kendaraan (STUK/KP/Asuransi) + SIM supir, dengan sisa hari
 * dan status yang sudah dihitung server berdasarkan ambang pengaturan.
 */
export const GET = handleApi(async () => {
  await requireAuth(AREA_ADMIN);
  const settings = await getSettings();

  const [kendaraanRows, supirRows] = await Promise.all([
    db.kendaraan.findMany({
      // Bus DITAHAN tetap dilacak dokumennya — hanya NONAKTIF yang dikecualikan
      where: { status: { not: 'NONAKTIF' } },
      select: {
        id: true,
        kode: true,
        nomorPolisi: true,
        namaPO: true,
        dokumen: { select: { id: true, jenis: true, nomor: true, berlakuSampai: true } },
      },
      orderBy: { kode: 'asc' },
    }),
    db.supir.findMany({
      where: { status: 'AKTIF' },
      select: {
        id: true,
        kode: true,
        nomorSIM: true,
        tipeSIM: true,
        masaBerlakuSIM: true,
        user: { select: { nama: true } },
      },
      orderBy: { kode: 'asc' },
    }),
  ]);

  const dokumenKendaraan = kendaraanRows.flatMap((bus) =>
    bus.dokumen.map((dok) => ({
      id: dok.id,
      kendaraanId: bus.id,
      kendaraanKode: bus.kode,
      nomorPolisi: bus.nomorPolisi,
      namaPO: bus.namaPO,
      jenis: dok.jenis,
      nomor: dok.nomor,
      berlakuSampai: dok.berlakuSampai,
      ...statusDokumen(dok.berlakuSampai, settings.ambangDokumenHari),
    })),
  );

  const simSupir = supirRows.map((supir) => ({
    supirId: supir.id,
    kode: supir.kode,
    nama: supir.user.nama,
    nomorSIM: supir.nomorSIM,
    tipeSIM: supir.tipeSIM,
    berlakuSampai: supir.masaBerlakuSIM,
    ...statusDokumen(supir.masaBerlakuSIM, settings.ambangDokumenHari),
  }));

  return jsonOk({ dokumenKendaraan, simSupir, ambangHari: settings.ambangDokumenHari });
});
