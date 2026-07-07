# SI-CEKAT

**Sistem Informasi Cek Kelaikan Angkutan Transportasi** — aplikasi web untuk pelaksanaan, pemantauan, dan pelaporan inspeksi keselamatan armada bus (*ramp check*) secara digital, transparan, dan real-time.

Supir mengisi 31 parameter uji sesuai formulir resmi dari ponselnya; sistem menghitung status kelaikan **di server** (tidak bisa dimanipulasi dari browser); admin memantau hasil, dokumen, dan tindak lanjut perbaikan dari dashboard.

---

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| Database | PostgreSQL (Supabase) + Prisma ORM |
| Autentikasi | Session JWT httpOnly (jose) + bcrypt |
| UI | Tailwind CSS v4, lucide-react, Recharts |
| Data layer client | TanStack Query |
| Ekspor | exceljs (Excel/CSV), pdf-lib (formulir PDF resmi) |
| Deploy | Vercel |

## Fitur

**Portal Supir** (mobile-first)
- Form ramp check 6 langkah: data kendaraan → Seksi I (administrasi) → Seksi II (teknis utama) → Seksi III (teknis penunjang) → tanda tangan digital → review
- Draft tersimpan otomatis di perangkat — isian tidak hilang bila aplikasi tertutup
- Hasil kelaikan (LAYAK / PERINGATAN / TIDAK LAYAK) langsung tampil setelah kirim
- Riwayat inspeksi pribadi + unduh PDF formulir resmi yang terisi otomatis

**Portal Admin** (dua peran: **Supervisor** kendali penuh, **Petugas** operasional harian)
- Dashboard KPI (total inspeksi, layak/peringatan/tidak layak, rata-rata skor) + grafik tren harian
- Riwayat semua inspeksi dengan filter & detail 31 parameter per seksi
- Laporan berkala: tabel rekap lengkap 31 kolom parameter + ekspor **Excel/CSV/PDF**
- Manajemen armada (CRUD + 4 dokumen: STUK/KIR, KP Reguler, KP Cadangan, Asuransi)
- Manajemen supir (CRUD + akun login + penugasan bus)
- Pelacak dokumen: masa berlaku dokumen kendaraan & SIM supir dengan penanda status
- Pusat notifikasi: armada tidak layak, dokumen kedaluwarsa, indikasi pengisian terlalu cepat, + opsi **Web Push** ke ponsel
- Log perbaikan pasca-inspeksi bermasalah — **siklus tertutup**: armada tidak layak otomatis *ditahan* sampai perbaikan selesai
- Riwayat aktivitas (audit log) & manajemen akun admin *(khusus Supervisor)*
- Pengaturan sistem: ambang skor, ambang peringatan dokumen, daftar item kritis, mode verifikasi ketat *(khusus Supervisor)*

**Integritas & transparansi**
- Scoring dihitung server dari pengaturan di database — bukan di browser
- Durasi pengisian dihitung server; pengisian mencurigakan (< ambang) ditandai
- Data laporan (trayek, jenis angkutan) di-*snapshot* saat inspeksi — laporan lama tidak berubah saat master data diedit
- Semua aksi tulis tercatat di `audit_log`, dapat ditelusuri di halaman Riwayat Aktivitas
- Armada/supir dengan riwayat inspeksi tidak bisa dihapus (hanya dinonaktifkan)
- Login dilindungi lockout (5× gagal → kunci 15 menit)

## Aturan Penilaian

1. Gagal pada **item kritis Seksi I** (administrasi) → `TIDAK_LAYAK`, tilang & dilarang operasional
2. Gagal pada **item kritis Seksi II** (teknis utama) → `TIDAK_LAYAK`, dilarang operasional
3. Gagal item non-kritis **atau** skor < ambang (bawaan 90%) → `PERINGATAN`, wajib perbaikan
4. Selainnya → `LAYAK`

Daftar item kritis (bawaan: seluruh Seksi I & II) dan ambang skor dapat diubah admin di **Pengaturan Sistem**.

---

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+ dan npm. Database bisa **lokal** (paling cepat, tanpa
instal apa pun) atau **Supabase** (sama dengan production).

### Opsi A — Database lokal, tanpa instalasi (disarankan untuk development)

Memakai *Prisma Dev*: PostgreSQL lokal yang berjalan lewat npm, tanpa Docker
dan tanpa instal PostgreSQL.

```bash
npm install
npm run db:local    # nyalakan database lokal (ulangi setiap habis restart komputer)
cp .env.example .env
```

Isi `.env` dengan koneksi lokal (URL persis seperti ini):

```env
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
DIRECT_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
AUTH_SECRET="<string acak min. 32 karakter>"
SEED_ADMIN_USERNAME="admin"
SEED_ADMIN_PASSWORD="<password admin>"
```

> Catatan: port database ditetapkan saat server `sicekat` pertama dibuat dan
> selanjutnya stabil. Bila di mesin Anda portnya berbeda, jalankan
> `npx prisma dev ls` dan salin URL `TCP` yang tampil.

Lalu:

```bash
npm run db:deploy   # buat semua tabel
npm run db:seed     # isi data contoh
npm run dev         # buka http://localhost:3000
```

Data tersimpan permanen di komputer Anda antar-restart (jalankan
`npm run db:local` lagi setelah komputer dinyalakan ulang).

### Opsi B — Supabase (database yang sama dengan production)

#### 1. Buat project Supabase
1. Buka [supabase.com/dashboard](https://supabase.com/dashboard) → **New Project**
2. Isi nama (mis. `si-cekat`), buat **Database Password** yang kuat (catat!), pilih region terdekat (Singapore / `ap-southeast-1`)
3. Setelah project jadi: klik tombol **Connect** di atas dashboard → tab **ORMs** → pilih **Prisma**
4. Salin kedua connection string yang ditampilkan:
   - **Transaction pooler** (port `6543`) → untuk `DATABASE_URL`
   - **Session pooler / Direct** (port `5432`) → untuk `DIRECT_URL`

#### 2. Konfigurasi environment
```bash
cp .env.example .env
```
Isi `.env`:
- `DATABASE_URL` dan `DIRECT_URL` dari langkah di atas (ganti `<password>` dengan password database)
- `AUTH_SECRET` — string acak min. 32 karakter:
  `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
- `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` — kredensial admin pertama

#### 3. Instal, migrasi, seed, jalankan
```bash
npm install
npm run db:deploy   # jalankan migrasi SQL ke Supabase
npm run db:seed     # isi data contoh (admin, 3 supir, 4 bus, riwayat inspeksi)
npm run dev         # buka http://localhost:3000
```

### Akun contoh hasil seed

| Peran | Login | Kata sandi |
| --- | --- | --- |
| Supervisor | sesuai `SEED_ADMIN_USERNAME` | sesuai `SEED_ADMIN_PASSWORD` |
| Petugas | `petugas` | `petugas123` |
| Supir | `DRV-0001` (Budi Santoso) | PIN `1234` |
| Supir | `DRV-0002` (Agus Setiawan) | PIN `5678` |
| Supir | `DRV-0003` (Joko Prasetyo) | PIN `9012` |

Supir juga bisa login memakai nomor SIM (dengan/tanpa tanda hubung). Supervisor & Petugas login lewat tab "Petugas Admin".

---

## Deploy ke Vercel

1. Push repository ke GitHub, lalu **Import Project** di [vercel.com](https://vercel.com)
2. Framework terdeteksi otomatis (Next.js); build command bawaan sudah benar (`npm run build` sudah memanggil `prisma generate`)
3. Tambahkan **Environment Variables**: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (nilai sama seperti `.env`). Untuk notifikasi Web Push (opsional), tambahkan juga `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
4. Deploy. Untuk migrasi database production, jalankan sekali dari mesin lokal:
   ```bash
   npm run db:deploy && npm run db:seed
   ```
   (memakai `.env` yang menunjuk ke database production)

> `DATABASE_URL` **wajib** memakai pooler port 6543 (`?pgbouncer=true`) — koneksi langsung akan kehabisan slot di lingkungan serverless.

---

## Skrip npm

| Skrip | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi (termasuk `prisma generate`) |
| `npm run db:migrate` | Buat & jalankan migrasi baru (pengembangan) |
| `npm run db:deploy` | Jalankan migrasi yang sudah ada (production) |
| `npm run db:seed` | Kosongkan & isi ulang data contoh |
| `npm run db:studio` | GUI database (Prisma Studio) |

## Struktur Direktori

```
prisma/
├── schema.prisma          # Skema database (10 tabel + enum)
├── migrations/            # Migrasi SQL
└── seed.ts                # Data contoh (hasil dihitung mesin scoring asli)
src/
├── app/
│   ├── api/               # REST API (auth, supir, kendaraan, inspeksi,
│   │                      #   laporan, dokumen, notifikasi, perbaikan, pengaturan)
│   ├── admin/             # Halaman portal admin
│   ├── supir/             # Halaman portal supir
│   └── login/
├── components/
│   ├── ui/                # Primitif design system (Button, Table, Dialog, …)
│   ├── layout/            # Shell admin (sidebar) & supir (bottom nav)
│   ├── inspeksi/          # Daftar/detail inspeksi + form 6 langkah
│   ├── armada/, supir/, akun/
│   └── providers.tsx      # TanStack Query + Toast
├── hooks/queries.ts       # SEMUA akses API client lewat hooks di sini
├── lib/
│   ├── inspeksi/          # Master 31 parameter uji + mesin scoring (server)
│   ├── auth/              # bcrypt + JWT session + cookie
│   ├── validators/        # Skema zod per domain
│   ├── api/               # Helper respons, guard role, client fetch
│   ├── pdf/               # Generator PDF laporan (dirancang dari nol, pdf-lib)
│   ├── ekspor/            # Ekspor Excel/CSV laporan
│   ├── db.ts              # PrismaClient singleton (driver adapter pg)
│   ├── settings.ts        # Pengaturan sistem (tabel pengaturan)
│   └── notifikasi.ts      # Notifikasi diturunkan dari data
├── proxy.ts               # Proteksi rute per role (middleware)
└── fonts/                 # Inter + JetBrains Mono (self-host)
public/templates/          # Arsip scan formulir resmi (referensi, tidak dipakai app)
```

## Konvensi Penting

- **Semua logika bisnis di server.** Client tidak pernah menghitung status kelaikan; endpoint mengabaikan hasil hitungan client.
- **Satu sumber kebenaran untuk 31 parameter**: `src/lib/inspeksi/form-items.ts` — dipakai form, validasi, scoring, laporan, dan PDF.
- **Akses API client hanya lewat `src/hooks/queries.ts`** agar cache & invalidasi konsisten.
- Respons API selalu beramplop `{ ok: true, data }` atau `{ ok: false, error }`.
- Hanya **draft** form inspeksi yang boleh disimpan di localStorage; data final selalu di PostgreSQL.
