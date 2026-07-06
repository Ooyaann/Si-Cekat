'use client';

import { PageHeader } from '@/components/ui/page-header';
import { DaftarInspeksi } from '@/components/inspeksi/daftar-inspeksi';

export default function RiwayatSupirPage() {
  return (
    <>
      <PageHeader title="Riwayat Inspeksi" description="Seluruh ramp check yang pernah Anda kirim" />
      <DaftarInspeksi basePath="/supir/inspeksi" tampilkanSupir={false} />
    </>
  );
}
