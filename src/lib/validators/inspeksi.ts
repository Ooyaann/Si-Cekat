import { z } from 'zod';
import {
  ITEM_BY_KODE,
  KONDISI_RADIO_STATUS,
  KONDISI_TOGGLE,
  TOTAL_ITEM,
} from '@/lib/inspeksi/form-items';

const itemIsianSchema = z.object({
  kode: z.string(),
  kondisi: z.string(),
  /** toggle_lr: true = sisi tersebut baik, false = bermasalah */
  detailKanan: z.boolean().optional(),
  detailKiri: z.boolean().optional(),
  /** info tambahan, mis. tipe SIM yang dibawa supir */
  keterangan: z.string().trim().max(200).optional(),
});

export const inspeksiCreateSchema = z
  .object({
    kendaraanId: z.string().min(1, 'Kendaraan wajib dipilih'),
    lokasiTipe: z.enum(['POOL', 'TERMINAL', 'LAINNYA']),
    lokasiNama: z.string().trim().min(2, 'Nama lokasi wajib diisi').max(120),
    catatan: z.string().trim().max(2000).optional(),
    tandaTangan: z
      .string()
      .startsWith('data:image/', 'Tanda tangan harus berupa gambar')
      .max(500_000, 'Ukuran tanda tangan terlalu besar'),
    waktuMulai: z.coerce.date(),
    items: z
      .array(itemIsianSchema)
      .length(TOTAL_ITEM, `Isian harus lengkap ${TOTAL_ITEM} parameter uji`),
  })
  .superRefine((data, ctx) => {
    const kodeTerlihat = new Set<string>();

    data.items.forEach((isian, index) => {
      const master = ITEM_BY_KODE.get(isian.kode);
      if (!master) {
        ctx.addIssue({ code: 'custom', path: ['items', index, 'kode'], message: `Kode item tidak dikenal: ${isian.kode}` });
        return;
      }
      if (kodeTerlihat.has(isian.kode)) {
        ctx.addIssue({ code: 'custom', path: ['items', index, 'kode'], message: `Kode item duplikat: ${isian.kode}` });
        return;
      }
      kodeTerlihat.add(isian.kode);

      // Nilai kondisi harus sah untuk tipe input item terkait
      const kondisiSah: readonly string[] =
        master.tipe === 'radio_status' || master.tipe === 'radio_sim'
          ? KONDISI_RADIO_STATUS
          : KONDISI_TOGGLE;
      if (!kondisiSah.includes(isian.kondisi)) {
        ctx.addIssue({
          code: 'custom',
          path: ['items', index, 'kondisi'],
          message: `Kondisi "${isian.kondisi}" tidak berlaku untuk item ${isian.kode}`,
        });
      }

      // Item kanan/kiri yang gagal wajib menyebut sisi mana yang bermasalah
      if (master.tipe === 'toggle_lr' && isian.kondisi === 'fail') {
        if (isian.detailKanan === undefined || isian.detailKiri === undefined) {
          ctx.addIssue({
            code: 'custom',
            path: ['items', index],
            message: `Item ${isian.kode} gagal — sisi kanan/kiri wajib diisi`,
          });
        } else if (isian.detailKanan && isian.detailKiri) {
          ctx.addIssue({
            code: 'custom',
            path: ['items', index],
            message: `Item ${isian.kode}: kondisi gagal tetapi kedua sisi ditandai baik`,
          });
        }
      }
    });
  });

export const inspeksiListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  dari: z.coerce.date().optional(),
  sampai: z.coerce.date().optional(),
  status: z.enum(['LAYAK', 'PERINGATAN', 'TIDAK_LAYAK']).optional(),
  supirId: z.string().optional(),
  kendaraanId: z.string().optional(),
  q: z.string().trim().max(60).optional(),
  sort: z.enum(['waktu', 'skor']).default('waktu'),
  arah: z.enum(['asc', 'desc']).default('desc'),
});

export type InspeksiCreateInput = z.infer<typeof inspeksiCreateSchema>;
export type InspeksiListQuery = z.infer<typeof inspeksiListQuerySchema>;
