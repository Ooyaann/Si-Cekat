'use client';

import { useState } from 'react';
import { FileDown } from 'lucide-react';
import type { InspeksiDetailDto } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

/** Unduh PDF formulir resmi yang terisi otomatis dari data inspeksi. */
export function TombolUnduhPdf({ data }: { data: InspeksiDetailDto }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const unduh = async () => {
    setLoading(true);
    try {
      const { unduhPdfInspeksi } = await import('@/lib/pdf/generator');
      await unduhPdfInspeksi(data);
      toast('sukses', 'PDF formulir berhasil diunduh');
    } catch (err) {
      toast('gagal', err instanceof Error ? err.message : 'Gagal membuat PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="secondary" onClick={unduh} loading={loading}>
      <FileDown className="size-4" /> Unduh PDF
    </Button>
  );
}
