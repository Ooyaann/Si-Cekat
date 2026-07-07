import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';
import { getNotifikasiUntukAdmin } from '@/lib/notifikasi';

/** GET /api/notifikasi — pusat notifikasi admin (diturunkan dari data terkini). */
export const GET = handleApi(async () => {
  const session = await requireAuth(AREA_ADMIN);
  const daftar = await getNotifikasiUntukAdmin(session.id);
  return jsonOk({
    daftar,
    belumDibaca: daftar.filter((n) => !n.dibaca).length,
  });
});

const aksiSchema = z.discriminatedUnion('aksi', [
  z.object({ aksi: z.literal('baca'), key: z.string().min(1) }),
  z.object({ aksi: z.literal('bacaSemua') }),
  z.object({ aksi: z.literal('bersihkan') }),
]);

/** POST /api/notifikasi — tandai dibaca / baca semua / bersihkan semua. */
export const POST = handleApi(async (req) => {
  const session = await requireAuth(AREA_ADMIN);
  const input = aksiSchema.parse(await readJson(req));

  if (input.aksi === 'baca') {
    await db.notifikasiBaca.upsert({
      where: { userId_notifKey: { userId: session.id, notifKey: input.key } },
      create: { userId: session.id, notifKey: input.key },
      update: {},
    });
  } else if (input.aksi === 'bacaSemua') {
    const daftar = await getNotifikasiUntukAdmin(session.id);
    await db.notifikasiBaca.createMany({
      data: daftar.filter((n) => !n.dibaca).map((n) => ({ userId: session.id, notifKey: n.key })),
      skipDuplicates: true,
    });
  } else {
    await db.notifikasiState.upsert({
      where: { userId: session.id },
      create: { userId: session.id, clearedAt: new Date() },
      update: { clearedAt: new Date() },
    });
  }

  return jsonOk({ berhasil: true });
});
