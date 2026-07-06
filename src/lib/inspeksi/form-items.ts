/**
 * Master 31 parameter uji kelaikan (Ramp Check) sesuai formulir resmi.
 *
 * Struktur ini adalah SATU-SATUNYA sumber kebenaran daftar item — dipakai oleh
 * form supir (UI), validasi endpoint, mesin scoring, dan kolom rekap laporan.
 */

export type SeksiKode = 'I' | 'II' | 'III';

export type TipeInput =
  | 'radio_status' // ada_berlaku | tidak_berlaku | tidak_ada  (dokumen)
  | 'radio_sim' // seperti radio_status + keterangan tipe SIM
  | 'toggle_lr' // ok | fail, dengan detail kanan/kiri saat fail
  | 'toggle_basic'; // ok | fail

export interface ItemUji {
  kode: string;
  label: string;
  tipe: TipeInput;
  /** Label tombol kondisi baik pada UI, mis. "Semua Menyala" */
  okLabel?: string;
  /** Label tombol kondisi gagal pada UI, mis. "Tidak Menyala" */
  failLabel?: string;
}

export interface KelompokUji {
  kode: string;
  judul: string;
  items: ItemUji[];
}

export interface SeksiUji {
  kode: SeksiKode;
  judul: string;
  deskripsi: string;
  kelompok: KelompokUji[];
}

export const SEKSI_UJI: SeksiUji[] = [
  {
    kode: 'I',
    judul: 'Unsur Administrasi',
    deskripsi: 'Kelengkapan dan masa berlaku dokumen kendaraan serta pengemudi',
    kelompok: [
      {
        kode: 'ADM',
        judul: 'Dokumen Wajib',
        items: [
          { kode: 'ADM-001', label: 'Kartu Uji / STUK', tipe: 'radio_status' },
          { kode: 'ADM-002', label: 'KP. Reguler', tipe: 'radio_status' },
          { kode: 'ADM-003', label: 'KP. Cadangan', tipe: 'radio_status' },
          { kode: 'ADM-004', label: 'SIM Pengemudi', tipe: 'radio_sim' },
        ],
      },
    ],
  },
  {
    kode: 'II',
    judul: 'Unsur Teknis Utama',
    deskripsi: 'Komponen vital keselamatan — kegagalan berakibat larangan operasional',
    kelompok: [
      {
        kode: 'A',
        judul: 'Sistem Penerangan',
        items: [
          { kode: 'TU-A-001a', label: 'Lampu Utama Dekat', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TU-A-001b', label: 'Lampu Utama Jauh', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TU-A-002a', label: 'Lampu Penunjuk Arah (Sein) Depan', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TU-A-002b', label: 'Lampu Penunjuk Arah (Sein) Belakang', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TU-A-003', label: 'Lampu Rem', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TU-A-004', label: 'Lampu Mundur', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        ],
      },
      {
        kode: 'B',
        judul: 'Sistem Pengereman',
        items: [
          { kode: 'TU-B-005', label: 'Kondisi Rem Utama', tipe: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
          { kode: 'TU-B-006', label: 'Kondisi Rem Parkir', tipe: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
        ],
      },
      {
        kode: 'C',
        judul: 'Badan Kendaraan',
        items: [
          { kode: 'TU-C-007', label: 'Kondisi Kaca Depan', tipe: 'toggle_basic', okLabel: 'Baik', failLabel: 'Buruk' },
        ],
      },
      {
        kode: 'D',
        judul: 'Ban',
        items: [
          { kode: 'TU-D-008a', label: 'Kondisi Ban Depan', tipe: 'toggle_lr', okLabel: 'Semua Laik', failLabel: 'Tidak Laik' },
          { kode: 'TU-D-008b', label: 'Kondisi Ban Belakang', tipe: 'toggle_lr', okLabel: 'Semua Laik', failLabel: 'Tidak Laik' },
        ],
      },
      {
        kode: 'E',
        judul: 'Perlengkapan',
        items: [
          { kode: 'TU-E-009', label: 'Sabuk Keselamatan Pengemudi', tipe: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Berfungsi/Tidak Ada' },
        ],
      },
    ],
  },
  {
    kode: 'III',
    judul: 'Unsur Teknis Penunjang',
    deskripsi: 'Komponen pendukung — kegagalan menghasilkan status peringatan',
    kelompok: [
      {
        kode: 'A',
        judul: 'Pengukur Kecepatan',
        items: [
          { kode: 'TP-A-010', label: 'Pengukur Kecepatan (Speedometer)', tipe: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Berfungsi/Tidak Ada' },
        ],
      },
      {
        kode: 'B',
        judul: 'Sistem Penerangan',
        items: [
          { kode: 'TP-B-011a', label: 'Lampu Posisi Depan', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
          { kode: 'TP-B-011b', label: 'Lampu Posisi Belakang', tipe: 'toggle_lr', okLabel: 'Semua Menyala', failLabel: 'Tidak Menyala' },
        ],
      },
      {
        kode: 'C',
        judul: 'Badan Kendaraan',
        items: [
          { kode: 'TP-C-012', label: 'Kaca Spion', tipe: 'toggle_basic', okLabel: 'Ada & Sesuai', failLabel: 'Tidak Ada/Tidak Sesuai' },
          { kode: 'TP-C-013', label: 'Penghapus Kaca (Wiper)', tipe: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
          { kode: 'TP-C-014', label: 'Klakson', tipe: 'toggle_basic', okLabel: 'Berfungsi', failLabel: 'Tidak Berfungsi' },
        ],
      },
      {
        kode: 'D',
        judul: 'Kapasitas Tempat Duduk',
        items: [
          { kode: 'TP-D-015', label: 'Jumlah Tempat Duduk Penumpang', tipe: 'toggle_basic', okLabel: 'Sesuai', failLabel: 'Tidak Sesuai' },
        ],
      },
      {
        kode: 'E',
        judul: 'Perlengkapan Kendaraan',
        items: [
          { kode: 'TP-E-016', label: 'Ban Cadangan', tipe: 'toggle_basic', okLabel: 'Ada dan Laik', failLabel: 'Tidak Ada/Tidak Laik' },
          { kode: 'TP-E-017', label: 'Segitiga Pengaman', tipe: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
          { kode: 'TP-E-018', label: 'Dongkrak', tipe: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
          { kode: 'TP-E-019', label: 'Pembuka Roda', tipe: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
          { kode: 'TP-E-020', label: 'Lampu Senter', tipe: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Ada/Tidak Berfungsi' },
        ],
      },
      {
        kode: 'F',
        judul: 'Tanggap Darurat',
        items: [
          { kode: 'TP-F-021', label: 'Pintu Darurat', tipe: 'toggle_basic', okLabel: 'Ada dan Berfungsi', failLabel: 'Tidak Ada/Tidak Berfungsi' },
          { kode: 'TP-F-022', label: 'Jendela Darurat', tipe: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
          { kode: 'TP-F-023', label: 'Alat Pemukul/Pemecah Kaca', tipe: 'toggle_basic', okLabel: 'Ada', failLabel: 'Tidak Ada' },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Turunan yang sering dipakai
// ---------------------------------------------------------------------------

export const SHORT_LABELS: Record<string, string> = {
  'ADM-001': 'STUK',
  'ADM-002': 'KP Reguler',
  'ADM-003': 'KP Cadangan',
  'ADM-004': 'SIM',
  'TU-A-001a': 'Lampu Dekat',
  'TU-A-001b': 'Lampu Jauh',
  'TU-A-002a': 'Sein Depan',
  'TU-A-002b': 'Sein Belakang',
  'TU-A-003': 'Lampu Rem',
  'TU-A-004': 'Lampu Mundur',
  'TU-B-005': 'Rem Utama',
  'TU-B-006': 'Rem Parkir',
  'TU-C-007': 'Kaca Depan',
  'TU-D-008a': 'Ban Depan',
  'TU-D-008b': 'Ban Belakang',
  'TU-E-009': 'Sabuk Pengemudi',
  'TP-A-010': 'Speedometer',
  'TP-B-011a': 'Posisi Depan',
  'TP-B-011b': 'Posisi Belakang',
  'TP-C-012': 'Kaca Spion',
  'TP-C-013': 'Wiper',
  'TP-C-014': 'Klakson',
  'TP-D-015': 'Kapasitas Seat',
  'TP-E-016': 'Ban Cadangan',
  'TP-E-017': 'Segitiga',
  'TP-E-018': 'Dongkrak',
  'TP-E-019': 'Kunci Roda',
  'TP-E-020': 'Senter',
  'TP-F-021': 'Pintu Darurat',
  'TP-F-022': 'Jendela Darurat',
  'TP-F-023': 'Pemecah Kaca',
};

export interface ItemUjiFlat extends ItemUji {
  seksi: SeksiKode;
  kelompokJudul: string;
  shortLabel: string;
}

/** Daftar rata semua item, urut sesuai formulir. */
export const SEMUA_ITEM: ItemUjiFlat[] = SEKSI_UJI.flatMap((seksi) =>
  seksi.kelompok.flatMap((kel) =>
    kel.items.map((item) => ({
      ...item,
      seksi: seksi.kode,
      kelompokJudul: kel.judul,
      shortLabel: SHORT_LABELS[item.kode] || item.label,
    })),
  ),
);

export const ITEM_BY_KODE: ReadonlyMap<string, ItemUjiFlat> = new Map(
  SEMUA_ITEM.map((item) => [item.kode, item]),
);

export const TOTAL_ITEM = SEMUA_ITEM.length; // 31

/**
 * Item kritis bawaan: seluruh Seksi I (administrasi) dan Seksi II (teknis
 * utama). Kegagalan pada item kritis = TIDAK LAYAK JALAN.
 * Daftar ini bisa dioverride admin lewat pengaturan `item_kritis`.
 */
export const DEFAULT_ITEM_KRITIS: string[] = SEMUA_ITEM.filter(
  (item) => item.seksi === 'I' || item.seksi === 'II',
).map((item) => item.kode);

// ---------------------------------------------------------------------------
// Nilai kondisi yang sah per tipe input
// ---------------------------------------------------------------------------

export const KONDISI_RADIO_STATUS = ['ada_berlaku', 'tidak_berlaku', 'tidak_ada'] as const;
export const KONDISI_TOGGLE = ['ok', 'fail'] as const;

export type KondisiRadioStatus = (typeof KONDISI_RADIO_STATUS)[number];
export type KondisiToggle = (typeof KONDISI_TOGGLE)[number];

/** Apakah sebuah nilai kondisi terhitung "baik/lulus" untuk tipe input terkait. */
export function isKondisiOk(tipe: TipeInput, kondisi: string): boolean {
  if (tipe === 'radio_status' || tipe === 'radio_sim') return kondisi === 'ada_berlaku';
  return kondisi === 'ok';
}
