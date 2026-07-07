import { db } from '@/lib/db';
import { getSettings } from '@/lib/settings';

/**
 * Notifikasi DITURUNKAN dari data (inspeksi, dokumen, SIM) setiap kali diminta
 * — tidak ada tabel notifikasi yang bisa basi. Yang disimpan hanya status
 * "sudah dibaca" (notifikasi_baca) dan "dibersihkan" (notifikasi_state).
 */

export type TipeNotifikasi = 'kritis' | 'peringatan' | 'info';

export interface Notifikasi {
  /** Kunci deterministik, mis. "insp-tl:<id>" — dipakai untuk status baca */
  key: string;
  tipe: TipeNotifikasi;
  judul: string;
  pesan: string;
  waktu: string; // ISO
  dibaca: boolean;
  /** Tautan halaman terkait untuk navigasi dari pusat notifikasi */
  href?: string;
}

const MS_PER_HARI = 1000 * 60 * 60 * 24;

function sisaHari(tanggal: Date | null): number | null {
  if (!tanggal) return null;
  return Math.ceil((tanggal.getTime() - Date.now()) / MS_PER_HARI);
}

function formatDurasi(detik: number): string {
  return `${Math.floor(detik / 60)} menit ${detik % 60} detik`;
}

export async function getNotifikasiUntukAdmin(userId: string): Promise<Notifikasi[]> {
  const settings = await getSettings();
  if (!settings.notifAktif) return [];

  const [state, dibacaRows, inspeksiTerkini, kendaraanAktif, supirAktif] = await Promise.all([
    db.notifikasiState.findUnique({ where: { userId } }),
    db.notifikasiBaca.findMany({ where: { userId }, select: { notifKey: true } }),
    db.inspeksi.findMany({
      where: { waktuSubmit: { gte: new Date(Date.now() - 90 * MS_PER_HARI) } },
      select: {
        id: true,
        nomor: true,
        statusFinal: true,
        sanksi: true,
        durasiDetik: true,
        waktuSubmit: true,
        supir: { select: { user: { select: { nama: true } } } },
        kendaraan: { select: { nomorPolisi: true, namaPO: true } },
      },
    }),
    db.kendaraan.findMany({
      // Termasuk bus DITAHAN — dokumennya tetap berjalan masa berlakunya
      where: { status: { not: 'NONAKTIF' } },
      select: { id: true, nomorPolisi: true, namaPO: true, dokumen: true },
    }),
    db.supir.findMany({
      where: { status: 'AKTIF' },
      select: { id: true, kode: true, masaBerlakuSIM: true, user: { select: { nama: true } } },
    }),
  ]);

  const dibaca = new Set(dibacaRows.map((r) => r.notifKey));
  const daftar: Notifikasi[] = [];

  // 1. Hasil inspeksi bermasalah + indikasi pengisian terlalu cepat
  for (const ins of inspeksiTerkini) {
    const nomorPolisi = ins.kendaraan.nomorPolisi;
    const namaSupir = ins.supir.user.nama;

    if (ins.statusFinal === 'TIDAK_LAYAK') {
      daftar.push({
        key: `insp-tl:${ins.id}`,
        tipe: 'kritis',
        judul: 'Armada Tidak Layak Jalan',
        pesan: `Bus ${nomorPolisi} (${ins.kendaraan.namaPO}) dinyatakan TIDAK LAYAK pada inspeksi ${ins.nomor} oleh ${namaSupir}.`,
        waktu: ins.waktuSubmit.toISOString(),
        dibaca: dibaca.has(`insp-tl:${ins.id}`),
        href: `/admin/inspeksi/${ins.id}`,
      });
    } else if (ins.statusFinal === 'PERINGATAN') {
      daftar.push({
        key: `insp-pw:${ins.id}`,
        tipe: 'peringatan',
        judul: 'Peringatan Kelaikan',
        pesan: `Bus ${nomorPolisi} berstatus PERINGATAN pada inspeksi ${ins.nomor} — ada item yang wajib diperbaiki.`,
        waktu: ins.waktuSubmit.toISOString(),
        dibaca: dibaca.has(`insp-pw:${ins.id}`),
        href: `/admin/inspeksi/${ins.id}`,
      });
    }

    if (ins.durasiDetik < settings.ambangDurasiDetik) {
      daftar.push({
        key: `insp-dur:${ins.id}`,
        tipe: 'peringatan',
        judul: 'Indikasi Pengisian Terlalu Cepat',
        pesan: `Inspeksi ${ins.nomor} oleh ${namaSupir} selesai dalam ${formatDurasi(ins.durasiDetik)} — periksa integritas isian.`,
        waktu: ins.waktuSubmit.toISOString(),
        dibaca: dibaca.has(`insp-dur:${ins.id}`),
        href: `/admin/inspeksi/${ins.id}`,
      });
    }
  }

  // 2. Dokumen kendaraan kedaluwarsa / hampir habis
  const labelDokumen: Record<string, string> = {
    STUK: 'KIR/STUK',
    KP_REGULER: 'KP Reguler',
    KP_CADANGAN: 'KP Cadangan',
    ASURANSI: 'Asuransi',
  };
  for (const bus of kendaraanAktif) {
    for (const dok of bus.dokumen) {
      const sisa = sisaHari(dok.berlakuSampai);
      if (sisa === null) continue;
      const label = labelDokumen[dok.jenis] ?? dok.jenis;

      if (sisa <= 0) {
        daftar.push({
          key: `doc-exp:${dok.id}`,
          tipe: 'kritis',
          judul: `${label} Kedaluwarsa`,
          pesan: `Masa berlaku ${label} armada ${bus.nomorPolisi} (${bus.namaPO}) telah HABIS — segera urus perpanjangan.`,
          waktu: new Date().toISOString(),
          dibaca: dibaca.has(`doc-exp:${dok.id}`),
          href: '/admin/dokumen',
        });
      } else if (sisa <= settings.ambangDokumenHari) {
        daftar.push({
          key: `doc-soon:${dok.id}`,
          tipe: 'info',
          judul: `${label} Hampir Habis`,
          pesan: `Masa berlaku ${label} armada ${bus.nomorPolisi} tinggal ${sisa} hari lagi.`,
          waktu: new Date().toISOString(),
          dibaca: dibaca.has(`doc-soon:${dok.id}`),
          href: '/admin/dokumen',
        });
      }
    }
  }

  // 3. SIM supir kedaluwarsa / hampir habis
  for (const supir of supirAktif) {
    const sisa = sisaHari(supir.masaBerlakuSIM);
    if (sisa === null || sisa > settings.ambangDokumenHari) continue;
    const kedaluwarsa = sisa <= 0;
    daftar.push({
      key: `sim:${supir.id}`,
      tipe: kedaluwarsa ? 'kritis' : 'peringatan',
      judul: kedaluwarsa ? 'SIM Kedaluwarsa' : 'Masa Berlaku SIM Hampir Habis',
      pesan: kedaluwarsa
        ? `SIM supir ${supir.user.nama} (${supir.kode}) telah HABIS — supir tidak diijinkan berkendara.`
        : `SIM supir ${supir.user.nama} tinggal ${sisa} hari lagi.`,
      waktu: new Date().toISOString(),
      dibaca: dibaca.has(`sim:${supir.id}`),
      href: '/admin/supir',
    });
  }

  // Notifikasi yang lebih lama dari waktu "bersihkan semua" disembunyikan
  const batasBersih = state?.clearedAt?.getTime() ?? 0;
  return daftar
    .filter((n) => new Date(n.waktu).getTime() > batasBersih)
    .sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime());
}
