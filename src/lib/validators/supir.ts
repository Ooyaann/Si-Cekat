import { z } from 'zod';

const pinSchema = z
  .string()
  .regex(/^\d{4,6}$/, 'PIN harus 4-6 digit angka');

export const supirCreateSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 karakter').max(100),
  nomorSIM: z.string().trim().min(5, 'Nomor SIM tidak valid').max(30),
  tipeSIM: z.enum(['B1 Umum', 'B2 Umum']),
  masaBerlakuSIM: z.coerce.date(),
  tanggalLahir: z.coerce.date().optional().nullable(),
  telepon: z
    .string()
    .trim()
    .regex(/^08\d{8,12}$/, 'Format nomor telepon tidak valid (08xxxxxxxxxx)')
    .optional()
    .nullable(),
  alamat: z.string().trim().max(300).optional().nullable(),
  pin: pinSchema,
  kendaraanAktifId: z.string().optional().nullable(),
  status: z.enum(['AKTIF', 'NONAKTIF']).optional(),
});

export const supirUpdateSchema = supirCreateSchema.partial().extend({
  // PIN hanya diganti bila dikirim
  pin: pinSchema.optional(),
});

export type SupirCreateInput = z.infer<typeof supirCreateSchema>;
export type SupirUpdateInput = z.infer<typeof supirUpdateSchema>;
