'use client';

import { useMe } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { FormGantiPassword } from '@/components/akun/form-ganti-password';
import { formatTanggal } from '@/lib/format';

function Baris({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-800">{value}</dd>
    </div>
  );
}

export default function ProfilSupirPage() {
  const { data, isLoading, isError, refetch } = useMe();

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data || !data.supir) return <ErrorState onRetry={() => refetch()} />;

  const supir = data.supir;

  return (
    <>
      <PageHeader title="Profil Saya" />

      <div className="space-y-4">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-800">
              {data.nama.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <p className="text-base font-bold text-slate-900">{data.nama}</p>
              <p className="font-mono text-xs text-slate-500">{supir.kode}</p>
              <Badge tone={supir.status === 'AKTIF' ? 'green' : 'slate'} className="mt-1.5">
                {supir.status === 'AKTIF' ? 'Supir Aktif' : 'Nonaktif'}
              </Badge>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Data Pengemudi" />
          <CardBody className="py-2">
            <dl className="divide-y divide-slate-100">
              <Baris label="Nomor SIM" value={<span className="font-mono">{supir.nomorSIM}</span>} />
              <Baris label="Golongan SIM" value={supir.tipeSIM} />
              <Baris label="Masa Berlaku SIM" value={formatTanggal(supir.masaBerlakuSIM)} />
              <Baris label="Tanggal Lahir" value={formatTanggal(supir.tanggalLahir)} />
              <Baris label="Telepon" value={supir.telepon ?? '—'} />
              <Baris
                label="Bus Ditugaskan"
                value={
                  supir.kendaraanAktif ? (
                    <span className="font-mono font-semibold">{supir.kendaraanAktif.nomorPolisi}</span>
                  ) : (
                    '—'
                  )
                }
              />
            </dl>
            <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Ada data yang tidak sesuai? Hubungi petugas administrator untuk pembaruan.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Ganti PIN" description="PIN dipakai untuk masuk ke aplikasi" />
          <CardBody>
            <FormGantiPassword modeSupir />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
