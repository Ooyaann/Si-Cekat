'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

/**
 * Mendengarkan event "sesi berakhir" dari API client (401) dan menampilkan
 * dialog login ulang. Draft form inspeksi tetap tersimpan di perangkat.
 */
export function GuardSesi() {
  const [tampil, setTampil] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handler = () => setTampil(true);
    window.addEventListener('sicekat:sesi-berakhir', handler);
    return () => window.removeEventListener('sicekat:sesi-berakhir', handler);
  }, []);

  const keLogin = () => {
    setTampil(false);
    router.replace('/login');
    router.refresh();
  };

  return (
    <Dialog
      open={tampil}
      onClose={keLogin}
      title="Sesi Anda Berakhir"
      footer={<Button onClick={keLogin}>Login Ulang</Button>}
    >
      <p className="text-sm text-slate-600">
        Demi keamanan, sesi login berakhir setelah 12 jam. Silakan masuk kembali — bila Anda sedang
        mengisi form inspeksi, draft isian tetap tersimpan di perangkat ini.
      </p>
    </Dialog>
  );
}
