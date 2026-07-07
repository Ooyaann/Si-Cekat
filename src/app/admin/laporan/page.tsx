'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, FileDown, FileSpreadsheet, FileText, X } from 'lucide-react';
import { useRekap } from '@/hooks/queries';
import { SEMUA_ITEM } from '@/lib/inspeksi/form-items';
import { eksporCsv, eksporExcel } from '@/lib/ekspor/laporan';
import { keInputDate, formatTanggal } from '@/lib/format';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/input';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';

const MS_PER_HARI = 1000 * 60 * 60 * 24;

export default function LaporanBerkalaPage() {
  const [dari, setDari] = useState(keInputDate(new Date(Date.now() - 30 * MS_PER_HARI)));
  const [sampai, setSampai] = useState(keInputDate(new Date()));
  const [status, setStatus] = useState('');
  const [namaPO, setNamaPO] = useState('');
  const [merk, setMerk] = useState('');
  const [tahun, setTahun] = useState('');
  const [mengekspor, setMengekspor] = useState(false);

  const { data, isLoading, isError, refetch } = useRekap({
    dari: dari || undefined,
    sampai: sampai || undefined,
    status: status || undefined,
    namaPO: namaPO || undefined,
    merk: merk || undefined,
    tahun: tahun || undefined,
  });
  const { toast } = useToast();

  const rows = data?.rows ?? [];

  const keExcel = async () => {
    if (rows.length === 0) return toast('peringatan', 'Tidak ada data untuk diekspor');
    setMengekspor(true);
    try {
      await eksporExcel(rows);
      toast('sukses', `${rows.length} baris diekspor ke Excel`);
    } catch {
      toast('gagal', 'Gagal membuat file Excel');
    } finally {
      setMengekspor(false);
    }
  };

  const keCsv = () => {
    if (rows.length === 0) return toast('peringatan', 'Tidak ada data untuk diekspor');
    eksporCsv(rows);
    toast('sukses', `${rows.length} baris diekspor ke CSV`);
  };

  const kePdf = async () => {
    if (rows.length === 0) return toast('peringatan', 'Tidak ada data untuk diekspor');
    setMengekspor(true);
    try {
      const { unduhPdfRekap } = await import('@/lib/pdf/rekap');
      const periode = `${formatTanggal(dari)} - ${formatTanggal(sampai)}`;
      await unduhPdfRekap(rows, periode);
      toast('sukses', 'Rekap PDF berhasil diunduh');
    } catch {
      toast('gagal', 'Gagal membuat rekap PDF');
    } finally {
      setMengekspor(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Laporan Berkala"
        description="Rekapitulasi lengkap hasil inspeksi termasuk 31 parameter uji individual"
        action={
          <>
            <Button variant="secondary" onClick={keCsv} disabled={isLoading || rows.length === 0}>
              <FileDown className="size-4" /> CSV
            </Button>
            <Button
              variant="secondary"
              onClick={kePdf}
              loading={mengekspor}
              disabled={isLoading || rows.length === 0}
            >
              <FileText className="size-4" /> Rekap PDF
            </Button>
            <Button onClick={keExcel} loading={mengekspor} disabled={isLoading || rows.length === 0}>
              <FileSpreadsheet className="size-4" /> Ekspor Excel
            </Button>
          </>
        }
      />

      <Card>
        {/* Filter */}
        <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-3 xl:grid-cols-6">
          <Field label="Dari Tanggal" htmlFor="dari">
            <Input id="dari" type="date" value={dari} onChange={(e) => setDari(e.target.value)} />
          </Field>
          <Field label="Sampai Tanggal" htmlFor="sampai">
            <Input id="sampai" type="date" value={sampai} onChange={(e) => setSampai(e.target.value)} />
          </Field>
          <Field label="Status Akhir" htmlFor="status">
            <Select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Semua</option>
              <option value="LAYAK">Layak Jalan</option>
              <option value="PERINGATAN">Peringatan</option>
              <option value="TIDAK_LAYAK">Tidak Layak</option>
            </Select>
          </Field>
          <Field label="Nama PO" htmlFor="po">
            <Input id="po" value={namaPO} onChange={(e) => setNamaPO(e.target.value)} placeholder="Semua PO" />
          </Field>
          <Field label="Merk" htmlFor="merk">
            <Input id="merk" value={merk} onChange={(e) => setMerk(e.target.value)} placeholder="Semua merk" />
          </Field>
          <Field label="Tahun" htmlFor="tahun">
            <Input
              id="tahun"
              type="number"
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              placeholder="Semua"
            />
          </Field>
        </div>

        {isLoading ? (
          <TabelSkeleton />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="Tidak ada data pada rentang filter ini" />
        ) : (
          <>
            {data.terpotong && (
              <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800">
                Data melebihi 2000 baris — persempit rentang tanggal agar laporan lengkap.
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 align-bottom">
                    <th className="sticky left-0 z-10 whitespace-nowrap bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 pb-3">
                      Inspeksi
                    </th>
                    {['Tanggal', 'PO', 'Supir', 'Kendaraan', 'Skor', 'Status'].map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 pb-3"
                      >
                        {h}
                      </th>
                    ))}
                    {SEMUA_ITEM.map((item) => (
                      <th
                        key={item.kode}
                        title={item.label}
                        className="whitespace-normal px-2 py-2.5 text-center text-[10px] font-bold text-slate-500 border-l border-slate-200/60 min-w-[80px] max-w-[80px] align-bottom leading-tight"
                      >
                        {item.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id} className="bg-white hover:bg-primary-50/40">
                      <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-4 py-2">
                        <Link
                          href={`/admin/inspeksi/${row.id}`}
                          className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                        >
                          {row.nomor}
                        </Link>
                      </td>
                      <td className="tnum whitespace-nowrap px-3 py-2 text-xs">{formatTanggal(row.tanggal)}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">{row.kendaraan.namaPO}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-xs">{row.supir.user.nama}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span className="font-mono text-xs font-semibold">{row.kendaraan.nomorPolisi}</span>
                        <span className="block text-[11px] text-slate-400">
                          {row.kendaraan.merk} {row.kendaraan.model} ({row.kendaraan.tahun})
                        </span>
                      </td>
                      <td className="tnum whitespace-nowrap px-3 py-2 text-xs font-semibold">{row.skorPersen}%</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <StatusBadge status={row.statusFinal} />
                      </td>
                      {SEMUA_ITEM.map((item) => {
                        const ok = row.itemStatus[item.kode];
                        return (
                          <td
                            key={item.kode}
                            className={cn(
                              'px-1.5 py-2.5 text-center border-l border-slate-100 min-w-[80px] max-w-[80px]',
                              ok === false && 'bg-red-50'
                            )}
                          >
                            {ok === undefined ? (
                              <span className="text-[10px] text-slate-300">—</span>
                            ) : ok ? (
                              <Check className="mx-auto size-3.5 text-green-600" aria-label="OK" />
                            ) : (
                              <X className="mx-auto size-3.5 text-red-600" aria-label="Gagal" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="tnum border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
              {rows.length} inspeksi pada rentang filter
            </p>
          </>
        )}
      </Card>
    </>
  );
}
