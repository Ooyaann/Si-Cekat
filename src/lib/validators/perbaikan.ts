import { z } from 'zod';

export const perbaikanCreateSchema = z.object({
  kendaraanId: z.string().min(1, 'Kendaraan wajib dipilih'),
  inspeksiId: z.string().optional().nullable(),
  itemKode: z.string().max(20).optional().nullable(),
  deskripsi: z.string().trim().min(3, 'Deskripsi minimal 3 karakter').max(500),
  catatan: z.string().trim().max(1000).optional().nullable(),
});

export const perbaikanUpdateSchema = z.object({
  deskripsi: z.string().trim().min(3).max(500).optional(),
  catatan: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(['MENUNGGU', 'SELESAI']).optional(),
  tanggalSelesai: z.coerce.date().optional().nullable(),
});

export type PerbaikanCreateInput = z.infer<typeof perbaikanCreateSchema>;
export type PerbaikanUpdateInput = z.infer<typeof perbaikanUpdateSchema>;
