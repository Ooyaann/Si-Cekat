# SI-CEKAT (Sistem Informasi Cek Kelaikan Angkutan Transportasi)

> Dokumen ini adalah ringkasan konteks project. Dokumentasi lengkap (fitur,
> arsitektur, setup lokal, deploy) ada di [README.md](README.md).

**SI-CEKAT** adalah aplikasi web untuk mempermudah pelaksanaan, pemantauan, dan
pelaporan inspeksi keselamatan armada bus (*ramp check*) secara real-time,
demi memastikan setiap armada yang beroperasi memenuhi standar administrasi
dan teknis kelaikan jalan.

## Arsitektur (revamp Juli 2026)

Aplikasi dirombak total dari prototype SPA (Vite + localStorage) menjadi
full-stack:

- **Next.js App Router + TypeScript** — satu codebase frontend + REST API,
  deploy di Vercel
- **PostgreSQL (Supabase) + Prisma** — seluruh data tersimpan terpusat;
  hasil inspeksi dinormalisasi per parameter sehingga rekap 31 item dihitung
  lewat SQL
- **Keamanan**: password/PIN di-hash (bcrypt), session JWT httpOnly, otorisasi
  per role (ADMIN / SUPIR) di middleware + setiap endpoint, audit log
- **Integritas**: scoring kelaikan, durasi pengisian, dan nomor ramp check
  dihitung di server; pengaturan ambang & item kritis tersimpan di database
- **Dua portal**: admin (desktop, sidebar) dan supir (mobile-first, bottom
  nav) dengan design system sendiri (Tailwind v4, tanpa template)

## Alur inti

1. Admin mendaftarkan armada (+ dokumen STUK/KP/Asuransi) dan supir (+ akun PIN)
2. Supir login → mengisi ramp check 6 langkah (31 parameter, formulir resmi)
   → tanda tangan digital → kirim
3. Server memvalidasi (zod), menghitung skor & status (LAYAK / PERINGATAN /
   TIDAK_LAYAK) beserta sanksinya, menyimpan permanen
4. Admin memantau dashboard, menindaklanjuti lewat log perbaikan, mengekspor
   laporan berkala (Excel/CSV) dan PDF formulir resmi per inspeksi

## Riwayat penting

- Kode prototype lama (Vite) tersimpan utuh di git history — commit
  "Checkpoint: kondisi terakhir prototype Vite sebelum revamp ke Next.js"
- Fitur foto dokumentasi dihapus dari rancangan; tanda tangan digital
  disimpan sebagai teks base64 di PostgreSQL
- PDF laporan dirancang dari nol dengan pdf-lib (src/lib/pdf/generator.ts) —
  bukan lagi overlay di atas scan formulir; uji render cepat:
  `npx tsx scratch/test-pdf.ts`
