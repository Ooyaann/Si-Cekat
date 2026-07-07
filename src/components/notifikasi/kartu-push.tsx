'use client';

import { BellRing, BellOff } from 'lucide-react';
import { usePush } from '@/hooks/use-push';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/**
 * Kartu pengaturan Web Push di perangkat ini. Disembunyikan bila browser tak
 * mendukung atau kunci VAPID belum dikonfigurasi (fitur opsional).
 */
export function KartuPush() {
  const { status, sibuk, didukung, aktifkan, matikan } = usePush();

  if (!didukung || status === 'tak-didukung' || status === 'memuat') return null;

  const aktif = status === 'aktif';
  const diblokir = status === 'diblokir';

  return (
    <Card>
      <CardBody className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 rounded-lg p-2 ${aktif ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-500'}`}
          >
            {aktif ? <BellRing className="size-5" /> : <BellOff className="size-5" />}
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">Notifikasi ke Perangkat Ini</p>
            <p className="text-xs text-slate-500">
              {diblokir
                ? 'Izin notifikasi diblokir di browser — aktifkan lewat pengaturan situs.'
                : aktif
                  ? 'Anda akan menerima notifikasi saat ada armada dinyatakan tidak layak, meski aplikasi tertutup.'
                  : 'Aktifkan agar tetap mendapat peringatan kejadian kritis walau aplikasi tidak dibuka.'}
            </p>
          </div>
        </div>
        {!diblokir &&
          (aktif ? (
            <Button variant="secondary" onClick={matikan} loading={sibuk}>
              <BellOff className="size-4" /> Matikan
            </Button>
          ) : (
            <Button onClick={aktifkan} loading={sibuk}>
              <BellRing className="size-4" /> Aktifkan
            </Button>
          ))}
      </CardBody>
    </Card>
  );
}
