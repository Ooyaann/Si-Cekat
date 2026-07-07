import 'dotenv/config';
import { db } from '../src/lib/db';
import { getSettings } from '../src/lib/settings';
import { nilaiInspeksi } from '../src/lib/inspeksi/scoring';
import { ITEM_BY_KODE, isKondisiOk } from '../src/lib/inspeksi/form-items';

async function runTest() {
  console.log("=== MEMULAI INTEGRATION TEST ===");

  // 1. Ambil data supir dan kendaraan
  const kendaraan = await db.kendaraan.findUnique({
    where: { nomorPolisi: 'B 7123 KCA' },
    select: { id: true, status: true, trayek: true, jenisAngkutan: true, nomorPolisi: true }
  });

  const supir = await db.supir.findFirst({
    where: { status: 'AKTIF' },
    select: { id: true }
  });

  if (!kendaraan || !supir) {
    throw new Error("Data kendaraan atau supir tidak ditemukan untuk pengetesan!");
  }

  // Bersihkan perbaikan lama untuk kendaraan ini demi isolasi tes
  await db.perbaikan.deleteMany({ where: { kendaraanId: kendaraan.id } });

  console.log(`Kendaraan uji: ${kendaraan.nomorPolisi} (Status awal: ${kendaraan.status})`);
  
  // Ambil settings untuk scoring
  const settings = await getSettings();

  // 2. Simulasikan pengisian form dengan item kritis BERMASALAH (Seksi I: Kartu KIR tidak ada)
  // ADM-001 adalah salah satu item kritis (lihat DEFAULT_ITEM_KRITIS)
  const itemsInput = [
    { kode: 'ADM-001', kondisi: 'tidak_ada' } // Item kritis administrasi gagal
  ];

  const hasil = nilaiInspeksi(itemsInput, {
    batasSkorLayak: settings.batasSkorLayak,
    itemKritis: settings.itemKritis
  });

  console.log(`Hasil penilaian simulasi: Status: ${hasil.statusFinal}, Jumlah Item Bermasalah: ${hasil.itemBermasalah.length}`);

  // 3. Jalankan Transaction Submit (Meniru src/app/api/inspeksi/route.ts)
  console.log("Menjalankan transaksi submit ramp check...");
  const nomor = `TEST-${Date.now()}`;
  const tanggal = new Date();
  
  const inspeksi = await db.$transaction(async (tx) => {
    const createdInspeksi = await tx.inspeksi.create({
      data: {
        nomor,
        supirId: supir.id,
        kendaraanId: kendaraan.id,
        tanggal,
        waktuMulai: new Date(),
        waktuSubmit: new Date(),
        durasiDetik: 120,
        lokasiTipe: 'POOL',
        lokasiNama: 'Pool Test',
        tandaTangan: 'data:image/png;base64,mock',
        snapshotTrayek: kendaraan.trayek,
        snapshotJenisAngkutan: kendaraan.jenisAngkutan,
        statusFinal: hasil.statusFinal,
        sanksi: hasil.sanksi,
        skorPersen: hasil.skorPersen,
        items: {
          create: itemsInput.map((isian) => {
            const master = ITEM_BY_KODE.get(isian.kode)!;
            return {
              itemKode: isian.kode,
              seksi: master.seksi,
              ok: isKondisiOk(master.tipe, isian.kondisi),
              kondisi: isian.kondisi,
            };
          }),
        },
      },
      select: { id: true, nomor: true }
    });

    if (hasil.statusFinal === 'TIDAK_LAYAK') {
      await tx.kendaraan.update({
        where: { id: kendaraan.id },
        data: { status: 'DITAHAN' },
      });
    }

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

  // 4. Verifikasi status kendaraan setelah submit
  const kSetelahSubmit = await db.kendaraan.findUnique({
    where: { id: kendaraan.id },
    select: { status: true }
  });
  console.log(`Verifikasi Status Kendaraan setelah submit: ${kSetelahSubmit?.status}`);
  if (kSetelahSubmit?.status !== 'DITAHAN') {
    throw new Error("Test Gagal: Status kendaraan harusnya DITAHAN!");
  }

  // Verifikasi log perbaikan dibuat
  const perbaikan = await db.perbaikan.findFirst({
    where: { kendaraanId: kendaraan.id, status: 'MENUNGGU', inspeksiId: inspeksi.id }
  });
  console.log(`Verifikasi Log Perbaikan dibuat: ID: ${perbaikan?.id}, Status: ${perbaikan?.status}`);
  if (!perbaikan) {
    throw new Error("Test Gagal: Log perbaikan tidak berhasil dibuat otomatis!");
  }

  // 5. Simulasikan Admin Menyelesaikan Perbaikan (Meniru PATCH /api/perbaikan/[id])
  console.log("Menjalankan transaksi penyelesaian perbaikan...");
  await db.$transaction(async (tx) => {
    const updated = await tx.perbaikan.update({
      where: { id: perbaikan.id },
      data: { status: 'SELESAI', tanggalSelesai: new Date() },
      include: {
        kendaraan: { select: { id: true, status: true } }
      }
    });

    const perbaikanAktifCount = await tx.perbaikan.count({
      where: {
        kendaraanId: updated.kendaraanId,
        status: 'MENUNGGU',
      },
    });

    console.log(`Sisa perbaikan MENUNGGU untuk kendaraan ini: ${perbaikanAktifCount}`);

    if (perbaikanAktifCount === 0 && updated.kendaraan.status === 'DITAHAN') {
      await tx.kendaraan.update({
        where: { id: updated.kendaraanId },
        data: { status: 'AKTIF' },
      });
      console.log("Status kendaraan berhasil dikembalikan ke AKTIF.");
    }
  });

  // 6. Verifikasi akhir status kendaraan
  const kAkhir = await db.kendaraan.findUnique({
    where: { id: kendaraan.id },
    select: { status: true }
  });
  console.log(`Verifikasi Akhir Status Kendaraan: ${kAkhir?.status}`);
  if (kAkhir?.status !== 'AKTIF') {
    throw new Error("Test Gagal: Status kendaraan akhir harusnya kembali AKTIF!");
  }

  console.log("=== INTEGRATION TEST BERHASIL DAN SELESAI ===");
}

runTest()
  .catch(console.error)
  .finally(async () => {
    await db.$disconnect();
  });
