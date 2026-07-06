import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Konvensi respons API:
 *   sukses -> { ok: true,  data: ... }
 *   gagal  -> { ok: false, error: "pesan", details?: ... }
 */

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function jsonFail(status: number, error: string, details?: unknown) {
  return NextResponse.json({ ok: false, error, details }, { status });
}

type RouteContext<P> = { params: Promise<P> };
type Handler<P> = (req: Request, ctx: RouteContext<P>) => Promise<Response>;

/** Bungkus handler route: error tervalidasi dipetakan ke status HTTP yang tepat. */
export function handleApi<P = Record<string, never>>(handler: Handler<P>): Handler<P> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return jsonFail(err.status, err.message);
      }
      if (err instanceof ZodError) {
        return jsonFail(422, 'Data tidak valid', err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
      }
      // Error unik/relasi Prisma yang umum
      const code = (err as { code?: string })?.code;
      if (code === 'P2002') {
        return jsonFail(409, 'Data dengan nilai unik yang sama sudah ada');
      }
      if (code === 'P2003') {
        return jsonFail(409, 'Data masih dipakai oleh data lain sehingga tidak bisa dihapus');
      }
      if (code === 'P2025') {
        return jsonFail(404, 'Data tidak ditemukan');
      }
      console.error('[api] unhandled error:', err);
      return jsonFail(500, 'Terjadi kesalahan pada server');
    }
  };
}

/** Ambil dan validasi body JSON. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, 'Body harus berupa JSON yang valid');
  }
}
