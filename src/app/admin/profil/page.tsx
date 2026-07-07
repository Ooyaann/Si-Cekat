'use client';

import { useMe } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ErrorState } from '@/components/ui/states';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { FormGantiPassword } from '@/components/akun/form-ganti-password';

export default function ProfilAdminPage() {
  const { data, isLoading, isError, refetch } = useMe();

  if (isLoading) return <DetailSkeleton />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  return (
    <>
      <PageHeader title="Profil Saya" description="Informasi akun dan keamanan" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Informasi Akun" />
          <CardBody>
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-800">
                {data.nama.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="text-base font-bold text-slate-900">{data.nama}</p>
                <p className="font-mono text-xs text-slate-500">@{data.username}</p>
                <Badge tone={data.role === 'ADMIN' ? 'blue' : 'slate'} className="mt-1.5">
                  {data.role === 'ADMIN' ? 'Supervisor' : 'Petugas'}
                </Badge>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Ganti Password"
            description="Gunakan password yang kuat dan tidak dipakai di layanan lain"
          />
          <CardBody>
            <FormGantiPassword modeSupir={false} />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
