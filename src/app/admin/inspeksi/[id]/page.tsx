'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { DetailInspeksi } from '@/components/inspeksi/detail-inspeksi';
import { TombolUnduhPdf } from '@/components/inspeksi/tombol-unduh-pdf';

export default function DetailInspeksiAdminPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <>
      <Link
        href="/admin/inspeksi"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="size-4" /> Kembali ke riwayat
      </Link>
      <DetailInspeksi id={id} aksi={(data) => <TombolUnduhPdf data={data} />} />
    </>
  );
}
