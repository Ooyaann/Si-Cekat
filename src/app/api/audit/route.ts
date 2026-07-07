import { z } from 'zod';
import { db } from '@/lib/db';
import { handleApi, jsonOk } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';

const auditQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
  entitas: z.string().trim().max(30).optional(),
  aksi: z.string().trim().max(30).optional(),
  dari: z.coerce.date().optional(),
  sampai: z.coerce.date().optional(),
});

/**
 * GET /api/audit — riwayat aktivitas sistem (admin).
 * Sumber transparansi: siapa melakukan apa dan kapan.
 */
export const GET = handleApi(async (req) => {
  await requireAuth('ADMIN');
  const url = new URL(req.url);
  const query = auditQuerySchema.parse(Object.fromEntries(url.searchParams));

  const where = {
    ...(query.entitas ? { entitas: query.entitas } : {}),
    ...(query.aksi ? { aksi: query.aksi } : {}),
    ...(query.dari || query.sampai
      ? {
          createdAt: {
            ...(query.dari ? { gte: query.dari } : {}),
            // batas atas inklusif sampai akhir hari
            ...(query.sampai ? { lte: new Date(query.sampai.getTime() + 24 * 60 * 60 * 1000 - 1) } : {}),
          },
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: {
        id: true,
        aksi: true,
        entitas: true,
        entitasId: true,
        detail: true,
        createdAt: true,
        user: { select: { nama: true, username: true, role: true } },
      },
    }),
  ]);

  return jsonOk({
    rows,
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
  });
});
