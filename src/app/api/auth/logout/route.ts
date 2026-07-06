import { handleApi, jsonOk } from '@/lib/api/http';
import { destroySession, getSession } from '@/lib/auth/session';
import { catatAudit } from '@/lib/audit';

export const POST = handleApi(async () => {
  const session = await getSession();
  await destroySession();
  if (session) {
    await catatAudit({ userId: session.id, aksi: 'LOGOUT', entitas: 'auth' });
  }
  return jsonOk({ keluar: true });
});
