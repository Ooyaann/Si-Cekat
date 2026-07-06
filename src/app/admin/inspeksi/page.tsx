'use client';

import { PageHeader } from '@/components/ui/page-header';
import { DaftarInspeksi } from '@/components/inspeksi/daftar-inspeksi';

export default function RiwayatInspeksiAdminPage() {
  return (
    <>
      <PageHeader
        title="Riwayat Inspeksi"
        description="Seluruh hasil ramp check yang dikirim supir, terbaru di atas"
      />
      <DaftarInspeksi basePath="/admin/inspeksi" tampilkanSupir />
    </>
  );
}
