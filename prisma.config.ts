import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Konfigurasi Prisma CLI (migrate, studio, seed).
// - Migrasi memakai DIRECT_URL (koneksi langsung Supabase, port 5432).
// - Runtime aplikasi memakai DATABASE_URL (pooler) — lihat src/lib/db.ts.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
