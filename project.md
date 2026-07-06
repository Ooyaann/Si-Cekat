# SI-CEKAT (Sistem Informasi Cek Kelaikan Angkutan Transportasi)

**SI-CEKAT** adalah aplikasi berbasis web modern yang dirancang untuk mempermudah pelaksanaan, pemantauan, dan pelaporan inspeksi keselamatan armada bus (Ramp Check) secara real-time. Aplikasi ini bertujuan untuk meningkatkan keselamatan transportasi jalan dengan memastikan setiap armada yang beroperasi memenuhi standar administrasi dan teknis kelaikan jalan.

---

## 🛠️ Arsitektur & Struktur Proyek

Proyek ini dibangun menggunakan arsitektur **Single Page Application (SPA)** dengan React dan Vite, memanfaatkan Tailwind CSS untuk desain antarmuka premium dan responsif.

Berikut adalah struktur direktori utama proyek:

```
si-cekat/
├── public/                  # Aset publik static (termasuk template PDF ramp check & data JSON)
│   └── data/                # Data simulasi lokal (kendaraan, supir, inspeksi)
├── src/
│   ├── assets/              # Gambar dan aset statis terkompilasi
│   ├── components/          # Komponen UI reusable (layout, form, input khusus)
│   │   ├── common/          # Komponen UI mendasar seperti Button, Card, Badge, CustomSelect
│   │   ├── form/            # Form per seksi inspeksi (FormAdministrasi, FormTeknisUtama, dll.)
│   │   └── layout/          # Layout navigasi Sidebar Admin, Bottom Nav Supir, dan Proteksi Halaman
│   ├── context/             # State Management menggunakan React Context API
│   │   ├── AuthContext.jsx       # Manajemen sesi login & hak akses (role)
│   │   ├── DataContext.jsx       # Pusat penyimpanan data armada, supir, & riwayat ramp check
│   │   ├── DialogContext.jsx     # Dialog konfirmasi & alert kustom
│   │   └── InspeksiContext.jsx   # Draft isian formulir ramp check berjalan milik supir
│   ├── data/                # Data konfigurasi form isian & daftar poin pengecekan
│   │   └── formItems.js          # Daftar 31 parameter uji kelaikan (Seksi I, II, & III)
│   ├── pages/               # Tampilan halaman utama berdasarkan peran pengguna
│   │   ├── admin/           # Halaman Admin (Dashboard, Kelola Armada/Supir, Laporan Berkala, Dokumen)
│   │   ├── public/          # Halaman publik (Login & Splash Screen)
│   │   └── supir/           # Halaman Supir (Dashboard, Formulir Inspeksi Baru, Riwayat)
│   ├── utils/               # Modul utilitas & fungsi pembantu
│   │   ├── pdfGenerator.js       # Generator dokumen PDF ramp check (mengisi template PDF lokal)
│   │   ├── pdfFieldConfig.js     # Pemetaan koordinat tanda centang (X, Y) pada halaman PDF template
│   │   └── scoring.js            # Algoritma perhitungan skor kelayakan keselamatan (%)
│   ├── App.jsx              # Routing utama & proteksi rute halaman
│   ├── main.jsx             # Entrypoint inisialisasi aplikasi React
│   └── index.css            # Pengaturan global CSS, Google Fonts, & kustomisasi utility Tailwind
└── package.json             # Manifes dependensi & script build proyek
```

---

## 🚀 Fitur Utama

Aplikasi SI-CEKAT terbagi menjadi dua hak akses utama (Role) dengan fungsionalitas yang spesifik:

### 1. Portal Pengemudi (Driver Portal)
*   **Formulir Ramp Check Digital**: Menggantikan formulir kertas dengan input digital interaktif yang mencakup **31 poin pengecekan** yang terbagi dalam 3 Seksi:
    *   *Seksi I (Administrasi)*: Kartu Uji/STUK, KP Reguler, KP Cadangan, dan SIM Pengemudi.
    *   *Seksi II (Teknis Utama)*: Sistem Penerangan, Sistem Pengereman, Badan Kendaraan (Kaca Depan), Kondisi Ban, dan Sabuk Keselamatan.
    *   *Seksi III (Teknis Penunjang)*: Pengukur Kecepatan, Lampu Posisi, Wiper, Klakson, Kapasitas Penumpang, Perlengkapan Cadangan (Ban Serep, Dongkrak, dll), serta Jalur Darurat.
*   **Tanda Tangan Digital**: Pengemudi dapat membubuhkan tanda tangan langsung di layar smartphone sebelum mengirim laporan.
*   **Riwayat Inspeksi**: Melihat riwayat pengujian mandiri yang pernah dilakukan beserta status kelaikan hasil pengujian.

### 2. Portal Admin (Administrator Portal)
*   **Dashboard Utama**: Memantau metrik keselamatan armada secara real-time melalui **5 KPI Card Kumulatif** (Total Inspeksi, Layak Jalan, Peringatan, Tidak Layak, & Rata-rata Skor Kepatuhan) dan grafik tren mingguan.
*   **Laporan Berkala & Rekapitulasi**:
    *   Tabel rekapitulasi lebar yang memuat data rinci: Tanggal, PO, Sopir, Plat Nomor, Merk, Model, Tahun Pembuatan, Skor, Status, Catatan, dan **status kelayakan 31 parameter uji individual**.
    *   Penyaringan (filtering) data tingkat tinggi berdasarkan **Rentang Tanggal, Merk, Model, Tahun Pembuatan, Nama PO, Sopir, dan Status Akhir**.
    *   Fungsi ekspor data laporan lengkap ke format **Microsoft Excel (.xlsx)** dan **CSV**.
*   **Kelola Data Armada (Manajemen Armada)**: Mendaftarkan bus baru, memperbarui berkas dokumen (STUK, KP), serta memfilter visualisasi status bus berdasarkan tahun pembuatannya.
*   **Kelola Data Supir (Manajemen Supir)**: Manajemen data personal pengemudi, pemantauan masa berlaku SIM, dan penugasan bus aktif.
*   **Pelacak Dokumen (Document Tracker)**: Memantau masa kedaluwarsa STUK/KIR, KP Reguler, dan Asuransi bus dengan penanda warna peringatan (aktif, segera kedaluwarsa, kedaluwarsa).
*   **Log Perbaikan**: Mencatat tindakan perbaikan pasca-inspeksi untuk armada yang berstatus Peringatan atau Tidak Layak Jalan.

---

## ⚡ Sistem Penilaian (Scoring) & Kelaikan
Penentuan status akhir kelaikan armada mengikuti regulasi keselamatan transportasi yang berlaku:
1.  **LAYAK JALAN**: Skor kepatuhan **100%** (tidak boleh ada satupun kegagalan pada parameter Seksi I dan Seksi II).
2.  **PERINGATAN**: Terjadi kegagalan ringan pada item penunjang (Seksi III) atau masa berlaku dokumen segera habis, dengan skor kepatuhan **>= 60%**. Armada diizinkan beroperasi dengan catatan wajib segera diperbaiki dalam jangka waktu tertentu.
3.  **TIDAK LAYAK JALAN**: Terdapat kegagalan pada parameter teknis utama (Seksi II - seperti rem blong, ban botak, lampu utama mati) atau administrasi vital (Seksi I - seperti STUK mati, SIM kedaluwarsa), atau skor total **< 60%**. Bus dilarang keras untuk beroperasi.

---

## 💻 Teknologi yang Digunakan

*   **Framework Utama**: [React.js](https://react.dev/) (menggunakan React Router DOM v7 untuk routing).
*   **Build Tool**: [Vite](https://vite.dev/) (sangat cepat untuk *development* & kompilasi aset produksi).
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) & Vanilla CSS kustom (Google Fonts Outfit & Inter, Google Material Symbols).
*   **Visualisasi Grafik**: [Recharts](https://recharts.org/) (grafik interaktif berkinerja tinggi).
*   **Generator PDF**: [pdf-lib](https://pdf-lib.js.org/) (memodifikasi file template PDF langsung di sisi klien secara cepat tanpa dependensi backend).
*   **Ekspor Spreadsheet**: [xlsx](https://sheetjs.com/) (SheetJS untuk menulis file Excel biner langsung dari browser).

---

## 🏃 Panduan Menjalankan Proyek Secara Lokal

### Prasyarat
Pastikan Anda sudah menginstal [Node.js](https://nodejs.org/) versi 18 atau yang lebih baru di komputer Anda.

### Langkah-langkah
1.  **Clone atau Unduh Proyek**:
    Buka terminal dan masuk ke direktori kerja Anda.
2.  **Instalasi Dependensi**:
    Jalankan perintah berikut untuk menginstal seluruh pustaka pendukung:
    ```bash
    npm install
    ```
3.  **Jalankan Development Server**:
    Jalankan server lokal untuk melihat aplikasi secara langsung:
    ```bash
    npm run dev
    ```
    Buka browser di alamat `http://localhost:5173`.
4.  **Kompilasi Produksi (Build)**:
    Untuk membuat bundel file siap rilis di server produksi:
    ```bash
    npm run build
    ```
    File hasil build akan berada di dalam direktori `/dist`.
