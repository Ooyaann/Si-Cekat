import { db } from '@/lib/db';
import { handleApi, jsonOk, ApiError } from '@/lib/api/http';
import { requireAuth } from '@/lib/api/guard';

/** Profil pengguna yang sedang login (selalu segar dari DB). */
export const GET = handleApi(async () => {
  const session = await requireAuth();

  const user = await db.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      username: true,
      nama: true,
      role: true,
      supir: {
        select: {
          id: true,
          kode: true,
          nomorSIM: true,
          tipeSIM: true,
          masaBerlakuSIM: true,
          tanggalLahir: true,
          telepon: true,
          status: true,
          kendaraanAktif: {
            select: {
              id: true,
              kode: true,
              nomorPolisi: true,
              namaPO: true,
              merk: true,
              model: true,
              status: true,
            },
          },
        },
      },
    },
  });
  if (!user) throw new ApiError(401, 'Akun tidak ditemukan — silakan login ulang');

  return jsonOk(user);
});
