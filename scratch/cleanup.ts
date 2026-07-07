import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const CONNECTION_STRING = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable";

// PENGAMAN: skrip ini men-drop SEMUA tabel — hanya boleh menyentuh DB lokal.
if (!/localhost|127\.0\.0\.1/.test(CONNECTION_STRING)) {
  console.error('DITOLAK: cleanup hanya boleh dijalankan terhadap database localhost.');
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString: CONNECTION_STRING });
const db = new PrismaClient({ adapter });

async function main() {
  console.log("Cleaning up template1 database...");
  
  const tables = [
    "audit_log",
    "pengaturan",
    "notifikasi_state",
    "notifikasi_baca",
    "perbaikan",
    "inspeksi_item",
    "inspeksi",
    "dokumen_kendaraan",
    "kendaraan",
    "supir",
    "users",
    "_prisma_migrations"
  ];

  for (const table of tables) {
    try {
      await db.$executeRawUnsafe(`DROP TABLE IF EXISTS "${table}" CASCADE;`);
      console.log(`Dropped table: ${table}`);
    } catch (e: any) {
      console.error(`Failed to drop table ${table}:`, e.message);
    }
  }

  const enums = [
    "Role",
    "StatusAktif",
    "JenisAngkutan",
    "JenisDokumen",
    "StatusInspeksi",
    "Sanksi",
    "LokasiTipe",
    "Seksi",
    "StatusPerbaikan"
  ];

  for (const type of enums) {
    try {
      await db.$executeRawUnsafe(`DROP TYPE IF EXISTS "${type}" CASCADE;`);
      console.log(`Dropped type: ${type}`);
    } catch (e: any) {
      console.error(`Failed to drop type ${type}:`, e.message);
    }
  }

  console.log("Cleanup finished.");
}

main()
  .catch(console.error)
  .finally(async () => {
    await db.$disconnect();
  });
