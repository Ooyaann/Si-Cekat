-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'SUPIR');

-- CreateEnum
CREATE TYPE "StatusAktif" AS ENUM ('AKTIF', 'NONAKTIF');

-- CreateEnum
CREATE TYPE "JenisAngkutan" AS ENUM ('AKAP', 'AKDP', 'PARIWISATA');

-- CreateEnum
CREATE TYPE "JenisDokumen" AS ENUM ('STUK', 'KP_REGULER', 'KP_CADANGAN', 'ASURANSI');

-- CreateEnum
CREATE TYPE "StatusInspeksi" AS ENUM ('LAYAK', 'PERINGATAN', 'TIDAK_LAYAK');

-- CreateEnum
CREATE TYPE "Sanksi" AS ENUM ('DIIJINKAN_OPERASIONAL', 'PERINGATAN_PERBAIKI', 'DILARANG_OPERASIONAL', 'TILANG_DILARANG_OPERASIONAL');

-- CreateEnum
CREATE TYPE "LokasiTipe" AS ENUM ('POOL', 'TERMINAL', 'LAINNYA');

-- CreateEnum
CREATE TYPE "Seksi" AS ENUM ('I', 'II', 'III');

-- CreateEnum
CREATE TYPE "StatusPerbaikan" AS ENUM ('MENUNGGU', 'SELESAI');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supir" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nomorSIM" TEXT NOT NULL,
    "tipeSIM" TEXT NOT NULL,
    "masaBerlakuSIM" DATE NOT NULL,
    "tanggalLahir" DATE,
    "telepon" TEXT,
    "alamat" TEXT,
    "status" "StatusAktif" NOT NULL DEFAULT 'AKTIF',
    "kendaraanAktifId" TEXT,

    CONSTRAINT "supir_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kendaraan" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nomorPolisi" TEXT NOT NULL,
    "namaPO" TEXT NOT NULL,
    "merk" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "kapasitas" INTEGER NOT NULL,
    "jenisAngkutan" "JenisAngkutan" NOT NULL,
    "trayek" TEXT,
    "lokasiPool" TEXT,
    "status" "StatusAktif" NOT NULL DEFAULT 'AKTIF',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kendaraan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dokumen_kendaraan" (
    "id" TEXT NOT NULL,
    "kendaraanId" TEXT NOT NULL,
    "jenis" "JenisDokumen" NOT NULL,
    "nomor" TEXT,
    "berlakuSampai" DATE,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dokumen_kendaraan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspeksi" (
    "id" TEXT NOT NULL,
    "nomor" TEXT NOT NULL,
    "supirId" TEXT NOT NULL,
    "kendaraanId" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "waktuMulai" TIMESTAMP(3) NOT NULL,
    "waktuSubmit" TIMESTAMP(3) NOT NULL,
    "durasiDetik" INTEGER NOT NULL,
    "lokasiTipe" "LokasiTipe" NOT NULL,
    "lokasiNama" TEXT NOT NULL,
    "catatan" TEXT,
    "tandaTangan" TEXT NOT NULL,
    "snapshotTrayek" TEXT,
    "snapshotJenisAngkutan" "JenisAngkutan" NOT NULL,
    "statusFinal" "StatusInspeksi" NOT NULL,
    "sanksi" "Sanksi" NOT NULL,
    "skorPersen" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inspeksi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inspeksi_item" (
    "id" TEXT NOT NULL,
    "inspeksiId" TEXT NOT NULL,
    "itemKode" TEXT NOT NULL,
    "seksi" "Seksi" NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "kondisi" TEXT NOT NULL,
    "detailKanan" BOOLEAN,
    "detailKiri" BOOLEAN,
    "keterangan" TEXT,

    CONSTRAINT "inspeksi_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perbaikan" (
    "id" TEXT NOT NULL,
    "kendaraanId" TEXT NOT NULL,
    "inspeksiId" TEXT,
    "itemKode" TEXT,
    "deskripsi" TEXT NOT NULL,
    "status" "StatusPerbaikan" NOT NULL DEFAULT 'MENUNGGU',
    "tanggalSelesai" DATE,
    "catatan" TEXT,
    "dicatatOlehId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "perbaikan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifikasi_baca" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notifKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifikasi_baca_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifikasi_state" (
    "userId" TEXT NOT NULL,
    "clearedAt" TIMESTAMP(3),

    CONSTRAINT "notifikasi_state_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "pengaturan" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pengaturan_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "aksi" TEXT NOT NULL,
    "entitas" TEXT NOT NULL,
    "entitasId" TEXT,
    "detail" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "supir_kode_key" ON "supir"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "supir_userId_key" ON "supir"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "supir_nomorSIM_key" ON "supir"("nomorSIM");

-- CreateIndex
CREATE UNIQUE INDEX "kendaraan_kode_key" ON "kendaraan"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "kendaraan_nomorPolisi_key" ON "kendaraan"("nomorPolisi");

-- CreateIndex
CREATE INDEX "dokumen_kendaraan_berlakuSampai_idx" ON "dokumen_kendaraan"("berlakuSampai");

-- CreateIndex
CREATE UNIQUE INDEX "dokumen_kendaraan_kendaraanId_jenis_key" ON "dokumen_kendaraan"("kendaraanId", "jenis");

-- CreateIndex
CREATE UNIQUE INDEX "inspeksi_nomor_key" ON "inspeksi"("nomor");

-- CreateIndex
CREATE INDEX "inspeksi_tanggal_idx" ON "inspeksi"("tanggal");

-- CreateIndex
CREATE INDEX "inspeksi_supirId_idx" ON "inspeksi"("supirId");

-- CreateIndex
CREATE INDEX "inspeksi_kendaraanId_idx" ON "inspeksi"("kendaraanId");

-- CreateIndex
CREATE INDEX "inspeksi_statusFinal_idx" ON "inspeksi"("statusFinal");

-- CreateIndex
CREATE INDEX "inspeksi_item_itemKode_ok_idx" ON "inspeksi_item"("itemKode", "ok");

-- CreateIndex
CREATE UNIQUE INDEX "inspeksi_item_inspeksiId_itemKode_key" ON "inspeksi_item"("inspeksiId", "itemKode");

-- CreateIndex
CREATE INDEX "perbaikan_status_idx" ON "perbaikan"("status");

-- CreateIndex
CREATE UNIQUE INDEX "notifikasi_baca_userId_notifKey_key" ON "notifikasi_baca"("userId", "notifKey");

-- CreateIndex
CREATE INDEX "audit_log_entitas_entitasId_idx" ON "audit_log"("entitas", "entitasId");

-- CreateIndex
CREATE INDEX "audit_log_createdAt_idx" ON "audit_log"("createdAt");

-- AddForeignKey
ALTER TABLE "supir" ADD CONSTRAINT "supir_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supir" ADD CONSTRAINT "supir_kendaraanAktifId_fkey" FOREIGN KEY ("kendaraanAktifId") REFERENCES "kendaraan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dokumen_kendaraan" ADD CONSTRAINT "dokumen_kendaraan_kendaraanId_fkey" FOREIGN KEY ("kendaraanId") REFERENCES "kendaraan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspeksi" ADD CONSTRAINT "inspeksi_supirId_fkey" FOREIGN KEY ("supirId") REFERENCES "supir"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspeksi" ADD CONSTRAINT "inspeksi_kendaraanId_fkey" FOREIGN KEY ("kendaraanId") REFERENCES "kendaraan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inspeksi_item" ADD CONSTRAINT "inspeksi_item_inspeksiId_fkey" FOREIGN KEY ("inspeksiId") REFERENCES "inspeksi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perbaikan" ADD CONSTRAINT "perbaikan_kendaraanId_fkey" FOREIGN KEY ("kendaraanId") REFERENCES "kendaraan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perbaikan" ADD CONSTRAINT "perbaikan_inspeksiId_fkey" FOREIGN KEY ("inspeksiId") REFERENCES "inspeksi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perbaikan" ADD CONSTRAINT "perbaikan_dicatatOlehId_fkey" FOREIGN KEY ("dicatatOlehId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifikasi_baca" ADD CONSTRAINT "notifikasi_baca_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifikasi_state" ADD CONSTRAINT "notifikasi_state_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

