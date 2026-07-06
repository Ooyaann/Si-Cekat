import { z } from 'zod';

const TAHUN_SEKARANG = new Date().getFullYear();

const dokumenItemSchema = z.object({
  nomor: z.string().trim().max(60).optional().nullable(),
  berlakuSampai: z.coerce.date().optional().nullable(),
});

export const kendaraanCreateSchema = z.object({
  nomorPolisi: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{1,2} \d{1,4} [A-Z]{1,3}$/, 'Format plat: B 1234 CD'),
  namaPO: z.string().trim().min(2).max(100),
  merk: z.string().trim().min(2).max(60),
  model: z.string().trim().min(1).max(60),
  tahun: z.coerce.number().int().min(1990).max(TAHUN_SEKARANG + 1),
  kapasitas: z.coerce.number().int().min(1).max(100),
  jenisAngkutan: z.enum(['AKAP', 'AKDP', 'PARIWISATA']),
  trayek: z.string().trim().max(120).optional().nullable(),
  lokasiPool: z.string().trim().max(120).optional().nullable(),
  status: z.enum(['AKTIF', 'NONAKTIF', 'DITAHAN']).optional(),
  dokumen: z
    .object({
      STUK: dokumenItemSchema.optional(),
      KP_REGULER: dokumenItemSchema.optional(),
      KP_CADANGAN: dokumenItemSchema.optional(),
      ASURANSI: dokumenItemSchema.optional(),
    })
    .optional(),
});

export const kendaraanUpdateSchema = kendaraanCreateSchema.partial();

export type KendaraanCreateInput = z.infer<typeof kendaraanCreateSchema>;
export type KendaraanUpdateInput = z.infer<typeof kendaraanUpdateSchema>;
