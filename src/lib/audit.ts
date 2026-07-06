import { db } from '@/lib/db';

/**
 * Catat aksi penting ke audit_log. Kegagalan menulis audit tidak boleh
 * menggagalkan aksi utamanya — cukup dilaporkan ke log server.
 */
export async function catatAudit(input: {
  userId: string | null;
  aksi: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'GANTI_PASSWORD';
  entitas: string;
  entitasId?: string;
  detail?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId: input.userId,
        aksi: input.aksi,
        entitas: input.entitas,
        entitasId: input.entitasId,
        detail: input.detail as object | undefined,
      },
    });
  } catch (err) {
    console.error('[audit] gagal mencatat:', err);
  }
}
