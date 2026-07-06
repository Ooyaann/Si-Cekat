// Konfigurasi koordinat (x, y) untuk overlay data ke PDF template
// Koordinat PDF: origin (0,0) ada di KIRI BAWAH
// Ukuran kertas template Folio/F4: 609.6 x 935.52 points
// Semua koordinat telah dikalibrasi sesuai FORMULIR INSPEKSI KESELAMATAN
// LALU LINTAS DAN ANGKUTAN JALAN UNTUK ANGKUTAN UMUM

export const PDF_FIELDS = {
  header: {
    // === DATA PEMERIKSAAN (Baris 1-5 kiri, Baris 6-10 kanan) ===
    // Baris 1: Hari/Tanggal (kolom kiri)
    hariTanggal: { x: 168, y: 844, size: 9 },
    // Baris 2: Lokasi -> Checkbox Terminal, Pool, Lainnya
    lokasi: {
      terminal: { x: 171, y: 830, size: 10 }, // Checkbox "Terminal"
      pool:     { x: 233, y: 830, size: 10 }, // Checkbox "Pool" (corrected from 221)
      lainnya:  { x: 281, y: 830, size: 10 }, // Checkbox "Lainnya" (corrected from 262)
    },
    // Baris 3: Nama Lokasi
    namaLokasi:    { x: 168, y: 816, size: 9 },
    // Baris 4: Nama Pengemudi
    namaPengemudi:  { x: 168, y: 802, size: 9 },
    // Baris 5: Umur
    umur:           { x: 168, y: 788, size: 9 },
    
    // Kolom kanan:
    // Baris 6: Nama PO
    namaPO:         { x: 440, y: 844, size: 9 },
    // Baris 7: Nomor Kendaraan (Sifat: Reguler / Cadangan)
    nomorKendaraan: { x: 438, y: 830, size: 7.5 }, // Font slightly smaller to prevent overlap
    sifat: {
      reguler:  { x: 485, y: 830 },
      cadangan: { x: 535, y: 830 },
    },
    // Baris 8: Nomor STUK
    nomorSTUK:      { x: 440, y: 816, size: 9 },
    // Baris 9: Jenis Trayek -> Checkboxes
    jenisTrayek: {
      akap:      { x: 379, y: 802, size: 10 },
      akdp:      { x: 425, y: 802, size: 10 },
      pariwisa:  { x: 469, y: 802, size: 10 },
      mpu:       { x: 525, y: 802, size: 10 },
      // Fallback text coordinate
      x: 440, y: 802, size: 9
    },
    // Baris 10: Trayek
    trayek:         { x: 440, y: 788, size: 9 },
  },
  
  // === SEKSI I - UNSUR ADMINISTRASI ===
  // Kolom OK: x_ok = 214
  // Kolom Gagal: x_gagal = 349, x_gagal2 = 404, x_gagal3 = 458
  seksiI: {
    // 1. Kartu Uji / STUK
    'ADM-001': { y: 738, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
    // 2. KP. Reguler
    'ADM-002': { y: 724, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
    // 3. KP. Cadangan (untuk kendaraan cadangan)
    'ADM-003': { y: 710, x_ok: 214, x_gagal: 349, x_gagal2: 404, x_gagal3: 458 },
    // 4. SIM Pengemudi (A Umum, B1 Umum, B2 Umum | SIM tidak sesuai)
    'ADM-004': { y: 696, x_ok: 214, x_gagal: 349 },
  },
  
  // === SEKSI II - UNSUR TEKNIS UTAMA ===
  // Kolom OK: x_ok = 214
  // Kolom Gagal: x_gagal = 349, x_gagal_kanan = 441, x_gagal_kiri = 486
  // Semua Y dialihkan naik +8 point dari kalibrasi sebelumnya agar masuk kotak
  seksiII: {
    // A. SISTEM PENERANGAN
    // 1. Lampu Utama Kendaraan
    //    a. Dekat
    'TU-A-001a': { y: 612, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    //    b. Jauh
    'TU-A-001b': { y: 598, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    // 2. Lampu Penunjuk Arah (Sein)
    //    a. Depan
    'TU-A-002a': { y: 570, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    //    b. Belakang
    'TU-A-002b': { y: 556, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    // 3. Lampu Rem
    'TU-A-003':  { y: 542, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    // 4. Lampu Mundur
    'TU-A-004':  { y: 528, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    
    // B. SISTEM PENGEREMAN
    // 5. Kondisi Rem Utama
    'TU-B-005':  { y: 500, x_ok: 214, x_gagal: 349 },
    // 6. Kondisi Rem Parkir
    'TU-B-006':  { y: 486, x_ok: 214, x_gagal: 349 },
    
    // C. BADAN KENDARAAN
    // 7. Kondisi Kaca Depan
    'TU-C-007':  { y: 458, x_ok: 214, x_gagal: 349 },
    
    // D. BAN
    // 8. Kondisi Ban
    //    a. Depan
    'TU-D-008a': { y: 430, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    //    b. Belakang
    'TU-D-008b': { y: 416, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    
    // E. PERLENGKAPAN
    // 9. Sabuk Keselamatan Pengemudi
    'TU-E-009':  { y: 388, x_ok: 214, x_gagal: 349 },
  },
  
  // === SEKSI III - UNSUR TEKNIS PENUNJANG ===
  // Kolom OK: x_ok = 214
  // Kolom Gagal: x_gagal = 349, x_gagal_kanan = 441, x_gagal_kiri = 486
  // Semua Y dialihkan turun -14 point dari kalibrasi sebelumnya agar masuk kotak dan tidak mengenai header
  seksiIII: {
    // A. PENGUKUR KECEPATAN
    // 10. Pengukur Kecepatan (Diturunkan agar tidak menimpa header sub-seksi)
    'TP-A-010':  { y: 310, x_ok: 214, x_gagal: 349 },
    
    // B. SISTEM PENERANGAN
    // 11. Lampu Posisi
    //     a. Depan
    'TP-B-011a': { y: 282, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    //     b. Belakang
    'TP-B-011b': { y: 268, x_ok: 214, x_gagal: 349, x_gagal_kanan: 441, x_gagal_kiri: 486 },
    
    // C. BADAN KENDARAAN
    // 12. Kaca Spion
    'TP-C-012':  { y: 240, x_ok: 214, x_gagal: 349 },
    // 13. Penghapus Kaca (Wiper)
    'TP-C-013':  { y: 226, x_ok: 214, x_gagal: 349 },
    // 14. Klakson
    'TP-C-014':  { y: 212, x_ok: 214, x_gagal: 349 },
    
    // D. KAPASITAS TEMPAT DUDUK
    // 15. Jumlah Tempat Duduk Penumpang
    'TP-D-015':  { y: 184, x_ok: 214, x_gagal: 349 },
    
    // E. PERLENGKAPAN KENDARAAN
    // 16. Ban Cadangan
    'TP-E-016':  { y: 156, x_ok: 214, x_gagal: 349 },
    // 17. Segitiga Pengaman
    'TP-E-017':  { y: 142, x_ok: 214, x_gagal: 349 },
    // 18. Dongkrak
    'TP-E-018':  { y: 128, x_ok: 214, x_gagal: 349 },
    // 19. Pembuka Roda
    'TP-E-019':  { y: 114, x_ok: 214, x_gagal: 349 },
    // 20. Lampu Senter
    'TP-E-020':  { y: 100, x_ok: 214, x_gagal: 349 },
    
    // F. TANGGAP DARURAT
    // 21. Pintu Darurat
    'TP-F-021':  { y: 72, x_ok: 214, x_gagal: 349 },
    // 22. Jendela Darurat
    'TP-F-022':  { y: 58, x_ok: 214, x_gagal: 349 },
    // 23. Alat Pemukul/Pemecah Kaca
    'TP-F-023':  { y: 44, x_ok: 214, x_gagal: 349 },
  },
  
  // === KESIMPULAN ===
  kesimpulan: {
    // Checkbox: LAIK JALAN (disesuaikan ke y=120)
    layakJalan:      { x: 56, y: 120, size: 12 },
    // Checkbox: TIDAK LAIK JALAN (disesuaikan ke y=120)
    tidakLayakJalan: { x: 217, y: 120, size: 12 },
    // Sanksi (disesuaikan ke y=106 dan y=92):
    diijinkanOperasi:    { x: 56, y: 106, size: 10 },
    tilangDilarang:      { x: 217, y: 106, size: 10 },
    peringatanPerbaiki:  { x: 56, y: 92, size: 10 },
    dilarangOperasi:     { x: 217, y: 92, size: 10 },
    // Catatan (diposisikan di bawah header CATATAN pada y=108, lebar diperlebar agar muat)
    catatan: { x: 360, y: 108, size: 8, maxWidth: 220 },
  },
  
  // === TANDA TANGAN ===
  tandaTangan: {
    // Area tanda tangan Pengemudi (kolom tengah-kiri)
    pengemudi: { x: 232, y: 38, width: 72, height: 24 }, // Disesuaikan agar pas di dalam kolom Pengemudi (lebar 84) tanpa melewati batas
    namaPengemudi: { x: 272, y: 32, size: 7 }, // Geser ke x=272 (tepat setelah 'Nama :') dengan font size 7 agar tidak overflow ke kolom penguji
  }
};
