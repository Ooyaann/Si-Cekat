/**
 * Bentuk data (DTO) yang dikembalikan API — dipakai hooks dan komponen.
 * Sinkron dengan `select` di route handler terkait.
 */

export type StatusInspeksi = 'LAYAK' | 'PERINGATAN' | 'TIDAK_LAYAK';
export type StatusAktif = 'AKTIF' | 'NONAKTIF' | 'DITAHAN';
export type JenisDokumen = 'STUK' | 'KP_REGULER' | 'KP_CADANGAN' | 'ASURANSI';
export type JenisAngkutan = 'AKAP' | 'AKDP' | 'PARIWISATA';
export type LokasiTipe = 'POOL' | 'TERMINAL' | 'LAINNYA';

export interface MeDto {
  id: string;
  username: string;
  nama: string;
  role: 'ADMIN' | 'PETUGAS' | 'SUPIR';
  supir: {
    id: string;
    kode: string;
    nomorSIM: string;
    tipeSIM: string;
    masaBerlakuSIM: string;
    tanggalLahir: string | null;
    telepon: string | null;
    status: StatusAktif;
    kendaraanAktif: {
      id: string;
      kode: string;
      nomorPolisi: string;
      namaPO: string;
      merk: string;
      model: string;
      status: StatusAktif;
    } | null;
  } | null;
}

export interface DokumenDto {
  id: string;
  jenis: JenisDokumen;
  nomor: string | null;
  berlakuSampai: string | null;
}

export interface KendaraanDto {
  id: string;
  kode: string;
  nomorPolisi: string;
  namaPO: string;
  merk: string;
  model: string;
  tahun: number;
  kapasitas: number;
  jenisAngkutan: JenisAngkutan;
  trayek: string | null;
  lokasiPool: string | null;
  status: StatusAktif;
  dokumen: DokumenDto[];
  supirAktif?: { id: string; kode: string; user: { nama: string } }[];
  _count?: { inspeksi: number };
}

export interface SupirDto {
  id: string;
  kode: string;
  nomorSIM: string;
  tipeSIM: string;
  masaBerlakuSIM: string;
  tanggalLahir: string | null;
  telepon: string | null;
  alamat: string | null;
  status: StatusAktif;
  user: { nama: string; username: string };
  kendaraanAktif: { id: string; kode: string; nomorPolisi: string; namaPO?: string } | null;
  _count?: { inspeksi: number };
}

export interface InspeksiRowDto {
  id: string;
  nomor: string;
  tanggal: string;
  waktuSubmit: string;
  durasiDetik: number;
  lokasiTipe: LokasiTipe;
  lokasiNama: string;
  statusFinal: StatusInspeksi;
  sanksi: string;
  skorPersen: number;
  supir: { id: string; kode: string; user: { nama: string } };
  kendaraan: {
    id: string;
    kode: string;
    nomorPolisi: string;
    namaPO: string;
    merk: string;
    model: string;
    tahun: number;
  };
}

export interface InspeksiListDto {
  rows: InspeksiRowDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface InspeksiItemDto {
  id: string;
  itemKode: string;
  seksi: 'I' | 'II' | 'III';
  ok: boolean;
  kondisi: string;
  detailKanan: boolean | null;
  detailKiri: boolean | null;
  keterangan: string | null;
}

export interface InspeksiDetailDto extends Omit<InspeksiRowDto, 'kendaraan' | 'supir'> {
  waktuMulai: string;
  catatan: string | null;
  tandaTangan: string;
  snapshotTrayek: string | null;
  snapshotJenisAngkutan: JenisAngkutan;
  supirId: string;
  items: InspeksiItemDto[];
  supir: { id: string; kode: string; nomorSIM: string; tipeSIM: string; user: { nama: string } };
  kendaraan: {
    id: string;
    kode: string;
    nomorPolisi: string;
    namaPO: string;
    merk: string;
    model: string;
    tahun: number;
    kapasitas: number;
    dokumen: DokumenDto[];
  };
  perbaikan: {
    id: string;
    itemKode: string | null;
    deskripsi: string;
    status: 'MENUNGGU' | 'SELESAI';
    tanggalSelesai: string | null;
  }[];
}

export interface HasilSubmitInspeksi {
  id: string;
  nomor: string;
  statusFinal: StatusInspeksi;
  sanksi: string;
  skorPersen: number;
  waktuSubmit: string;
  durasiDetik: number;
  itemBermasalah: { kode: string; label: string; seksi: 'I' | 'II' | 'III' }[];
}

export interface StatistikDto {
  periodeHari: number;
  inspeksi: {
    total: number;
    hariIni: number;
    layak: number;
    peringatan: number;
    tidakLayak: number;
    rataSkor: number;
  };
  tren: { tanggal: string; LAYAK: number; PERINGATAN: number; TIDAK_LAYAK: number }[];
  armada: { total: number; aktif: number };
  supir: { total: number; aktif: number };
  dokumen: { segeraHabis: number; kedaluwarsa: number };
  perbaikan: { menunggu: number };
}

export interface RekapRowDto {
  id: string;
  nomor: string;
  tanggal: string;
  waktuSubmit: string;
  durasiDetik: number;
  lokasiTipe: LokasiTipe;
  lokasiNama: string;
  snapshotTrayek: string | null;
  snapshotJenisAngkutan: JenisAngkutan;
  statusFinal: StatusInspeksi;
  sanksi: string;
  skorPersen: number;
  catatan: string | null;
  supir: { kode: string; nomorSIM: string; user: { nama: string } };
  kendaraan: { kode: string; nomorPolisi: string; namaPO: string; merk: string; model: string; tahun: number };
  itemStatus: Record<string, boolean>;
}

export interface PelacakDokumenDto {
  dokumenKendaraan: {
    id: string;
    kendaraanId: string;
    kendaraanKode: string;
    nomorPolisi: string;
    namaPO: string;
    jenis: JenisDokumen;
    nomor: string | null;
    berlakuSampai: string | null;
    sisaHari: number | null;
    status: 'AKTIF' | 'SEGERA_HABIS' | 'KEDALUWARSA' | 'BELUM_DIISI';
  }[];
  simSupir: {
    supirId: string;
    kode: string;
    nama: string;
    nomorSIM: string;
    tipeSIM: string;
    berlakuSampai: string;
    sisaHari: number | null;
    status: 'AKTIF' | 'SEGERA_HABIS' | 'KEDALUWARSA' | 'BELUM_DIISI';
  }[];
  ambangHari: number;
}

export interface NotifikasiDto {
  daftar: {
    key: string;
    tipe: 'kritis' | 'peringatan' | 'info';
    judul: string;
    pesan: string;
    waktu: string;
    dibaca: boolean;
    href?: string;
  }[];
  belumDibaca: number;
}

export interface PerbaikanDto {
  id: string;
  itemKode: string | null;
  deskripsi: string;
  catatan: string | null;
  status: 'MENUNGGU' | 'SELESAI';
  tanggalSelesai: string | null;
  createdAt: string;
  kendaraan: { id: string; kode: string; nomorPolisi: string; namaPO: string };
  inspeksi: { id: string; nomor: string; statusFinal: StatusInspeksi } | null;
  dicatatOleh: { nama: string } | null;
}

export interface AkunAdminDto {
  id: string;
  username: string;
  nama: string;
  role: 'ADMIN' | 'PETUGAS';
  createdAt: string;
  terkunciSampai: string | null;
}

export interface AuditRowDto {
  id: string;
  aksi: string;
  entitas: string;
  entitasId: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
  user: { nama: string; username: string; role: 'ADMIN' | 'PETUGAS' | 'SUPIR' } | null;
}

export interface AuditListDto {
  rows: AuditRowDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PengaturanDto {
  batasSkorLayak: number;
  ambangDokumenHari: number;
  ambangDurasiDetik: number;
  notifAktif: boolean;
  verifikasiKetat: boolean;
  itemKritis: string[];
}
