import { handleApi, jsonOk, readJson } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';
import { getSettings, saveSettings } from '@/lib/settings';
import { pengaturanUpdateSchema } from '@/lib/validators/pengaturan';
import { catatAudit } from '@/lib/audit';

/** GET /api/pengaturan — pengaturan sistem saat ini (admin). */
export const GET = handleApi(async () => {
  await requireAuth('ADMIN');
  return jsonOk(await getSettings());
});

/** PUT /api/pengaturan — simpan sebagian/semua pengaturan (admin). */
export const PUT = handleApi(async (req) => {
  const session = await requireAuth('ADMIN');
  const input = pengaturanUpdateSchema.parse(await readJson(req));

  await saveSettings(input);

  await catatAudit({
    userId: session.id,
    aksi: 'UPDATE',
    entitas: 'pengaturan',
    detail: { field: Object.keys(input) },
  });

  return jsonOk(await getSettings());
});
