import { z } from 'zod';

export const loginSchema = z.object({
  mode: z.enum(['admin', 'supir']),
  /** admin: username; supir: kode supir (DRV-0001) atau nomor SIM */
  identifier: z.string().trim().min(1, 'ID wajib diisi').max(60),
  password: z.string().min(1, 'Password/PIN wajib diisi').max(100),
});

export const gantiPasswordSchema = z.object({
  passwordLama: z.string().min(1, 'Password lama wajib diisi'),
  passwordBaru: z
    .string()
    .min(6, 'Minimal 6 karakter')
    .max(100),
});

export type LoginInput = z.infer<typeof loginSchema>;
