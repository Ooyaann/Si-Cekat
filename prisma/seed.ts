/**
 * Seeder database SI-CEKAT.
 *
 * Menghapus lalu mengisi ulang seluruh data dengan contoh yang konsisten:
 * hasil setiap inspeksi dihitung memakai mesin scoring produksi
 * (src/lib/inspeksi/scoring.ts), bukan angka yang diketik manual.
 *
 * Jalankan: npm run db:seed
 */
import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { hashPassword } from '../src/lib/auth/password';
import { SEMUA_ITEM, isKondisiOk, type ItemUjiFlat } from '../src/lib/inspeksi/form-items';
import { nilaiInspeksi, type ItemPenilaian } from '../src/lib/inspeksi/scoring';
import { DEFAULT_SETTINGS } from '../src/lib/settings';

const adapter = new PrismaPg({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

// PNG transparan 1x1 sebagai placeholder tanda tangan data contoh
const TTD_PLACEHOLDER =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function hariLalu(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function tanggalSaja(d: Date): Date {
  return new Date(d.toISOString().slice(0, 10));
}

/** Kondisi "baik" default untuk sebuah item sesuai tipe inputnya. */
function kondisiOkDefault(item: ItemUjiFlat): string {
  return item.tipe === 'radio_status' || item.tipe === 'radio_sim' ? 'ada_berlaku' : 'ok';
}

interface FailSpec {
  kondisi: string;
  detailKanan?: boolean;
  detailKiri?: boolean;
}

/** Bangun isian 31 item: semua baik kecuali yang disebut di `gagal`. */
function buatItems(gagal: Record<string, FailSpec> = {}): ItemPenilaian[] {
  return SEMUA_ITEM.map((item) => {
    const fail = gagal[item.kode];
    if (!fail) return { kode: item.kode, kondisi: kondisiOkDefault(item) };
    return {
      kode: item.kode,
      kondisi: fail.kondisi,
      detailKanan: fail.detailKanan,
      detailKiri: fail.detailKiri,
    };
  });
}

async function main() {
  console.log('Menghapus data lama...');
  await db.auditLog.deleteMany();
  await db.notifikasiBaca.deleteMany();
  await db.notifikasiState.deleteMany();
  await db.perbaikan.deleteMany();
  await db.inspeksiItem.deleteMany();
  await db.inspeksi.deleteMany();
  await db.dokumenKendaraan.deleteMany();
  await db.supir.deleteMany();
  await db.kendaraan.deleteMany();
  await db.user.deleteMany();
  await db.pengaturan.deleteMany();

  // -------------------------------------------------------------------------
  // Pengaturan sistem
  // -------------------------------------------------------------------------
  console.log('Mengisi pengaturan bawaan...');
  await db.pengaturan.createMany({
    data: [
      { key: 'batas_skor_layak', value: DEFAULT_SETTINGS.batasSkorLayak },
      { key: 'ambang_dokumen_hari', value: DEFAULT_SETTINGS.ambangDokumenHari },
      { key: 'ambang_durasi_detik', value: DEFAULT_SETTINGS.ambangDurasiDetik },
      { key: 'notif_aktif', value: DEFAULT_SETTINGS.notifAktif },
      { key: 'verifikasi_ketat', value: DEFAULT_SETTINGS.verifikasiKetat },
      { key: 'item_kritis', value: DEFAULT_SETTINGS.itemKritis },
    ],
  });

  // -------------------------------------------------------------------------
  // Akun admin
  // -------------------------------------------------------------------------
  const adminUsername = process.env.SEED_ADMIN_USERNAME ?? 'admin';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'GantiPasswordIni!';
  console.log(`Membuat akun admin "${adminUsername}"...`);
  await db.user.create({
    data: {
      username: adminUsername,
      passwordHash: await hashPassword(adminPassword),
      role: 'ADMIN',
      nama: 'Administrator Dishub',
    },
  });

  // Akun petugas contoh (operasional harian, tanpa akses sistem)
  console.log('Membuat akun petugas "petugas"...');
  await db.user.create({
    data: {
      username: 'petugas',
      passwordHash: await hashPassword('petugas123'),
      role: 'PETUGAS',
      nama: 'Petugas Lapangan',
    },
  });

  // -------------------------------------------------------------------------
  // Armada
  // -------------------------------------------------------------------------
  console.log('Membuat data armada...');
  const kendaraanData = [
    {
      kode: 'KND-0001',
      nomorPolisi: 'B 7123 KCA',
      namaPO: 'PO. Sinar Jaya',
      merk: 'Mercedes-Benz',
      model: 'OH 1626L',
      tahun: 2019,
      kapasitas: 40,
      jenisAngkutan: 'AKAP' as const,
      trayek: 'Jakarta - Bandung',
      lokasiPool: 'Pool Jakarta Utama',
      dokumen: {
        stuk: { nomor: 'KIR-JKT-8821-A', berlakuSampai: hariLalu(-98) }, // ±3 bulan lagi
        kpReguler: { nomor: 'KP-2024-0101', berlakuSampai: hariLalu(-193) },
        kpCadangan: { nomor: 'KPC-2024-0101', berlakuSampai: hariLalu(-193) },
        asuransi: { nomor: 'INS-88213-JR', berlakuSampai: hariLalu(-55) },
      },
    },
    {
      kode: 'KND-0002',
      nomorPolisi: 'D 5678 EF',
      namaPO: 'PO. Kramat Djati',
      merk: 'Hino',
      model: 'RK8 R260',
      tahun: 2021,
      kapasitas: 50,
      jenisAngkutan: 'PARIWISATA' as const,
      trayek: 'Bandung - Semarang',
      lokasiPool: 'Pool Bandung',
      dokumen: {
        // STUK hampir habis (12 hari) — untuk demo notifikasi dokumen
        stuk: { nomor: 'KIR-BDG-4421-B', berlakuSampai: hariLalu(-12) },
        kpReguler: { nomor: 'KP-2024-0202', berlakuSampai: hariLalu(-76) },
        kpCadangan: { nomor: 'KPC-2024-0202', berlakuSampai: hariLalu(-76) },
        asuransi: { nomor: 'INS-44217-JR', berlakuSampai: hariLalu(-148) },
      },
    },
    {
      kode: 'KND-0003',
      nomorPolisi: 'F 9012 GH',
      namaPO: 'PO. Budiman',
      merk: 'Scania',
      model: 'K410iB',
      tahun: 2022,
      kapasitas: 45,
      jenisAngkutan: 'AKDP' as const,
      trayek: 'Bogor - Sukabumi',
      lokasiPool: 'Pool Bogor',
      dokumen: {
        stuk: { nomor: 'KIR-BGR-6601-C', berlakuSampai: hariLalu(-247) },
        kpReguler: { nomor: 'KP-2025-0303', berlakuSampai: hariLalu(-323) },
        kpCadangan: { nomor: 'KPC-2025-0303', berlakuSampai: hariLalu(-323) },
        asuransi: { nomor: 'INS-66013-JR', berlakuSampai: hariLalu(-196) },
      },
    },
    {
      kode: 'KND-0004',
      nomorPolisi: 'B 3345 TQ',
      namaPO: 'PO. Sinar Jaya',
      merk: 'Mercedes-Benz',
      model: 'OH 1526',
      tahun: 2017,
      kapasitas: 40,
      jenisAngkutan: 'AKAP' as const,
      trayek: 'Jakarta - Yogyakarta',
      lokasiPool: 'Pool Jakarta Utama',
      dokumen: {
        // KP Reguler sudah kedaluwarsa — untuk demo notifikasi kritis
        stuk: { nomor: 'KIR-JKT-1745-D', berlakuSampai: hariLalu(-41) },
        kpReguler: { nomor: 'KP-2023-0404', berlakuSampai: hariLalu(23) },
        kpCadangan: { nomor: 'KPC-2023-0404', berlakuSampai: hariLalu(23) },
        asuransi: { nomor: 'INS-17452-JR', berlakuSampai: hariLalu(-84) },
      },
    },
  ];

  const kendaraanIds: Record<string, string> = {};
  for (const data of kendaraanData) {
    const { dokumen, ...kendaraan } = data;
    const created = await db.kendaraan.create({
      data: {
        ...kendaraan,
        dokumen: {
          create: [
            { jenis: 'STUK', nomor: dokumen.stuk.nomor, berlakuSampai: tanggalSaja(dokumen.stuk.berlakuSampai) },
            { jenis: 'KP_REGULER', nomor: dokumen.kpReguler.nomor, berlakuSampai: tanggalSaja(dokumen.kpReguler.berlakuSampai) },
            { jenis: 'KP_CADANGAN', nomor: dokumen.kpCadangan.nomor, berlakuSampai: tanggalSaja(dokumen.kpCadangan.berlakuSampai) },
            { jenis: 'ASURANSI', nomor: dokumen.asuransi.nomor, berlakuSampai: tanggalSaja(dokumen.asuransi.berlakuSampai) },
          ],
        },
      },
    });
    kendaraanIds[data.kode] = created.id;
  }

  // -------------------------------------------------------------------------
  // Supir (login: kode/nomor SIM + PIN)
  // -------------------------------------------------------------------------
  console.log('Membuat data supir...');
  const supirData = [
    {
      kode: 'DRV-0001',
      nama: 'Budi Santoso',
      nomorSIM: '8291-3321-998',
      tipeSIM: 'B1 Umum',
      masaBerlakuSIM: hariLalu(-155),
      tanggalLahir: new Date('1984-03-17'),
      telepon: '081234567890',
      pin: '1234',
      kendaraanKode: 'KND-0001',
    },
    {
      kode: 'DRV-0002',
      nama: 'Agus Setiawan',
      nomorSIM: '7761-2219-445',
      tipeSIM: 'B2 Umum',
      masaBerlakuSIM: hariLalu(-26), // hampir habis — demo notifikasi SIM
      tanggalLahir: new Date('1988-09-02'),
      telepon: '082198765432',
      pin: '5678',
      kendaraanKode: 'KND-0002',
    },
    {
      kode: 'DRV-0003',
      nama: 'Joko Prasetyo',
      nomorSIM: '5512-8830-771',
      tipeSIM: 'B2 Umum',
      masaBerlakuSIM: hariLalu(-410),
      tanggalLahir: new Date('1979-12-24'),
      telepon: '085711223344',
      pin: '9012',
      kendaraanKode: 'KND-0003',
    },
  ];

  const supirIds: Record<string, string> = {};
  for (const data of supirData) {
    const supir = await db.supir.create({
      data: {
        kode: data.kode,
        nomorSIM: data.nomorSIM,
        tipeSIM: data.tipeSIM,
        masaBerlakuSIM: tanggalSaja(data.masaBerlakuSIM),
        tanggalLahir: data.tanggalLahir,
        telepon: data.telepon,
        kendaraanAktif: { connect: { id: kendaraanIds[data.kendaraanKode] } },
        user: {
          create: {
            username: data.kode,
            passwordHash: await hashPassword(data.pin),
            role: 'SUPIR',
            nama: data.nama,
          },
        },
      },
    });
    supirIds[data.kode] = supir.id;
  }

  // -------------------------------------------------------------------------
  // Inspeksi contoh (hasil dihitung mesin scoring)
  // -------------------------------------------------------------------------
  console.log('Membuat riwayat inspeksi contoh...');
  const opsiPenilaian = {
    batasSkorLayak: DEFAULT_SETTINGS.batasSkorLayak,
    itemKritis: DEFAULT_SETTINGS.itemKritis,
  };

  interface InspeksiSpec {
    hariKe: number; // berapa hari yang lalu
    jamMulai: number;
    durasiDetik: number;
    supirKode: string;
    kendaraanKode: string;
    lokasiTipe: 'POOL' | 'TERMINAL' | 'LAINNYA';
    lokasiNama: string;
    catatan?: string;
    gagal?: Record<string, FailSpec>;
  }

  const inspeksiSpecs: InspeksiSpec[] = [
    { hariKe: 20, jamMulai: 6, durasiDetik: 1092, supirKode: 'DRV-0001', kendaraanKode: 'KND-0001', lokasiTipe: 'POOL', lokasiNama: 'Pool Jakarta Utama', catatan: 'Semua kondisi baik dan laik operasional.' },
    { hariKe: 20, jamMulai: 7, durasiDetik: 1210, supirKode: 'DRV-0002', kendaraanKode: 'KND-0002', lokasiTipe: 'TERMINAL', lokasiNama: 'Terminal Leuwipanjang' },
    {
      hariKe: 14,
      jamMulai: 6,
      durasiDetik: 1345,
      supirKode: 'DRV-0003',
      kendaraanKode: 'KND-0003',
      lokasiTipe: 'POOL',
      lokasiNama: 'Pool Bogor',
      catatan: 'Segitiga pengaman tidak ditemukan di bagasi.',
      gagal: { 'TP-E-017': { kondisi: 'fail' } }, // -> PERINGATAN
    },
    {
      hariKe: 9,
      jamMulai: 5,
      durasiDetik: 1523,
      supirKode: 'DRV-0001',
      kendaraanKode: 'KND-0004',
      lokasiTipe: 'POOL',
      lokasiNama: 'Pool Jakarta Utama',
      catatan: 'Lampu rem kiri mati total, wiper macet. Kendaraan ditahan.',
      gagal: {
        'TU-A-003': { kondisi: 'fail', detailKanan: true, detailKiri: false }, // kritis -> TIDAK_LAYAK
        'TP-C-013': { kondisi: 'fail' },
      },
    },
    { hariKe: 7, jamMulai: 6, durasiDetik: 1188, supirKode: 'DRV-0002', kendaraanKode: 'KND-0002', lokasiTipe: 'POOL', lokasiNama: 'Pool Bandung' },
    {
      hariKe: 3,
      jamMulai: 6,
      durasiDetik: 95, // di bawah ambang 120 detik — demo notifikasi "pengisian cepat"
      supirKode: 'DRV-0003',
      kendaraanKode: 'KND-0003',
      lokasiTipe: 'TERMINAL',
      lokasiNama: 'Terminal Baranangsiang',
    },
    { hariKe: 1, jamMulai: 6, durasiDetik: 1275, supirKode: 'DRV-0001', kendaraanKode: 'KND-0001', lokasiTipe: 'POOL', lokasiNama: 'Pool Jakarta Utama' },
  ];

  const nomorUrutPerTanggal = new Map<string, number>();
  let inspeksiTidakLayakId: string | null = null;

  for (const spec of inspeksiSpecs) {
    const tanggal = hariLalu(spec.hariKe);
    const tanggalStr = tanggal.toISOString().slice(0, 10).replace(/-/g, '');
    const urut = (nomorUrutPerTanggal.get(tanggalStr) ?? 0) + 1;
    nomorUrutPerTanggal.set(tanggalStr, urut);

    const waktuMulai = new Date(tanggal);
    waktuMulai.setHours(spec.jamMulai, 15, 0, 0);
    const waktuSubmit = new Date(waktuMulai.getTime() + spec.durasiDetik * 1000);

    const items = buatItems(spec.gagal);
    const hasil = nilaiInspeksi(items, opsiPenilaian);
    const kendaraan = kendaraanData.find((k) => k.kode === spec.kendaraanKode)!;

    const created = await db.inspeksi.create({
      data: {
        nomor: `RC-${tanggalStr}-${String(urut).padStart(3, '0')}`,
        supirId: supirIds[spec.supirKode],
        kendaraanId: kendaraanIds[spec.kendaraanKode],
        tanggal: tanggalSaja(tanggal),
        waktuMulai,
        waktuSubmit,
        durasiDetik: spec.durasiDetik,
        lokasiTipe: spec.lokasiTipe,
        lokasiNama: spec.lokasiNama,
        catatan: spec.catatan,
        tandaTangan: TTD_PLACEHOLDER,
        snapshotTrayek: kendaraan.trayek,
        snapshotJenisAngkutan: kendaraan.jenisAngkutan,
        statusFinal: hasil.statusFinal,
        sanksi: hasil.sanksi,
        skorPersen: hasil.skorPersen,
        items: {
          create: items.map((isian) => {
            const master = SEMUA_ITEM.find((m) => m.kode === isian.kode)!;
            return {
              itemKode: isian.kode,
              seksi: master.seksi,
              ok: isKondisiOk(master.tipe, isian.kondisi),
              kondisi: isian.kondisi,
              detailKanan: isian.detailKanan,
              detailKiri: isian.detailKiri,
              keterangan: master.tipe === 'radio_sim' ? 'B1 Umum' : undefined,
            };
          }),
        },
      },
    });

    if (hasil.statusFinal === 'TIDAK_LAYAK') inspeksiTidakLayakId = created.id;
  }

  // -------------------------------------------------------------------------
  // Log perbaikan tindak lanjut
  // -------------------------------------------------------------------------
  if (inspeksiTidakLayakId) {
    console.log('Membuat log perbaikan contoh...');
    await db.perbaikan.createMany({
      data: [
        {
          kendaraanId: kendaraanIds['KND-0004'],
          inspeksiId: inspeksiTidakLayakId,
          itemKode: 'TU-A-003',
          deskripsi: 'Penggantian bohlam dan perbaikan wiring lampu rem kiri',
          status: 'SELESAI',
          tanggalSelesai: tanggalSaja(hariLalu(6)),
          catatan: 'Sudah diuji ulang, menyala normal.',
        },
        {
          kendaraanId: kendaraanIds['KND-0004'],
          inspeksiId: inspeksiTidakLayakId,
          itemKode: 'TP-C-013',
          deskripsi: 'Perbaikan motor wiper kaca depan',
          status: 'MENUNGGU',
        },
      ],
    });
  }

  const jumlah = {
    user: await db.user.count(),
    supir: await db.supir.count(),
    kendaraan: await db.kendaraan.count(),
    inspeksi: await db.inspeksi.count(),
    item: await db.inspeksiItem.count(),
  };
  console.log('Seed selesai:', jumlah);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
