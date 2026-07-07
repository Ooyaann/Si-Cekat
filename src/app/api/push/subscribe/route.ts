import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk, readJson } from '@/lib/api/http';
import { AREA_ADMIN, requireAuth } from '@/lib/api/guard';

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

const unsubscribeSchema = z.object({ endpoint: z.string().url() });

/** POST /api/push/subscribe — daftarkan perangkat ini untuk menerima push. */
export const POST = handleApi(async (req) => {
  const session = await requireAuth(AREA_ADMIN);
  const input = subscribeSchema.parse(await readJson(req));

  // endpoint unik: perangkat yang sama meng-upsert (bisa berpindah pemilik akun)
  await db.pushSubscription.upsert({
    where: { endpoint: input.endpoint },
    create: {
      userId: session.id,
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
    },
    update: { userId: session.id, p256dh: input.keys.p256dh, auth: input.keys.auth },
  });

  return jsonOk({ berlangganan: true });
});

/** DELETE /api/push/subscribe — hentikan langganan perangkat ini. */
export const DELETE = handleApi(async (req) => {
  await requireAuth(AREA_ADMIN);
  const input = unsubscribeSchema.parse(await readJson(req));
  await db.pushSubscription.deleteMany({ where: { endpoint: input.endpoint } });
  return jsonOk({ berlangganan: false });
});
