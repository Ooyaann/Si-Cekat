/**
 * Wrapper fetch untuk memanggil API internal dari client component.
 * Semua respons memakai amplop { ok, data | error } — lihat src/lib/api/http.ts.
 */

export class ApiFetchError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiFetchError';
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let payload: { ok: boolean; data?: T; error?: string; details?: unknown };
  try {
    payload = await res.json();
  } catch {
    throw new ApiFetchError(res.status, 'Respons server tidak valid');
  }

  if (!res.ok || !payload.ok) {
    // Sesi kedaluwarsa di tengah pemakaian -> beri tahu app agar menampilkan
    // dialog login ulang (draft form tetap aman di perangkat)
    if (res.status === 401 && !url.startsWith('/api/auth/')) {
      window.dispatchEvent(new Event('sicekat:sesi-berakhir'));
    }
    throw new ApiFetchError(res.status, payload.error ?? 'Terjadi kesalahan', payload.details);
  }
  return payload.data as T;
}

export const api = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
  put: <T>(url: string, body?: unknown) => request<T>('PUT', url, body),
  patch: <T>(url: string, body?: unknown) => request<T>('PATCH', url, body),
  delete: <T>(url: string) => request<T>('DELETE', url),
};

/** Susun query string, buang nilai kosong/undefined. */
export function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const str = search.toString();
  return str ? `?${str}` : '';
}
