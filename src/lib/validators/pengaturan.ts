import { z } from 'zod';
import { ITEM_BY_KODE } from '@/lib/inspeksi/form-items';

export const pengaturanUpdateSchema = z
  .object({
    batasSkorLayak: z.coerce.number().int().min(50).max(100),
    ambangDokumenHari: z.coerce.number().int().min(7).max(120),
    ambangDurasiDetik: z.coerce.number().int().min(30).max(1800),
    notifAktif: z.boolean(),
    verifikasiKetat: z.boolean(),
    itemKritis: z
      .array(z.string())
      .refine(
        (kodes) => kodes.every((kode) => ITEM_BY_KODE.has(kode)),
        'Berisi kode item yang tidak dikenal',
      ),
  })
  .partial();

export type PengaturanUpdateInput = z.infer<typeof pengaturanUpdateSchema>;
