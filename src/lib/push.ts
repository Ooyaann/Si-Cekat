import 'server-only';
import webpush from 'web-push';
import { db } from '@/lib/db';

/**
 * Pengirim Web Push ke perangkat admin/petugas. Fitur bersifat OPSIONAL:
 * bila kunci VAPID belum diatur, semua fungsi menjadi no-op sehingga aplikasi
 * tetap berjalan normal tanpa notifikasi push.
 */

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@si-cekat.example';

export const pushAktif = Boolean(PUBLIC_KEY && PRIVATE_KEY);

if (pushAktif) {
  webpush.setVapidDetails(SUBJECT, PUBLIC_KEY!, PRIVATE_KEY!);
}

export interface IsiPush {
  judul: string;
  pesan: string;
  href?: string;
}

/**
 * Kirim notifikasi push ke seluruh perangkat sekumpulan user.
 * Langganan yang sudah tidak valid (410/404) dibersihkan otomatis.
 */
export async function kirimPushKeUser(userIds: string[], isi: IsiPush): Promise<void> {
  if (!pushAktif || userIds.length === 0) return;

  const langganan = await db.pushSubscription.findMany({
    where: { userId: { in: userIds } },
  });
  if (langganan.length === 0) return;

  const payload = JSON.stringify(isi);
  const kedaluwarsa: string[] = [];

  await Promise.all(
    langganan.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload,
        );
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          kedaluwarsa.push(sub.id);
        } else {
          console.error('[push] gagal kirim:', status ?? err);
        }
      }
    }),
  );

  if (kedaluwarsa.length > 0) {
    await db.pushSubscription.deleteMany({ where: { id: { in: kedaluwarsa } } });
  }
}

/** Kirim push ke semua supervisor & petugas (mis. saat kejadian kritis). */
export async function kirimPushKeAdmin(isi: IsiPush): Promise<void> {
  if (!pushAktif) return;
  const admins = await db.user.findMany({
    where: { role: { in: ['ADMIN', 'PETUGAS'] } },
    select: { id: true },
  });
  await kirimPushKeUser(
    admins.map((a) => a.id),
    isi,
  );
}
