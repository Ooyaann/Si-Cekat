'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpDown, Search } from 'lucide-react';
import { useInspeksiList } from '@/hooks/queries';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { formatDurasi, formatWaktu } from '@/lib/format';
import { cn } from '@/lib/cn';

type SortKey = 'waktu' | 'skor';

/**
 * Daftar inspeksi dengan filter, sort, dan paginasi.
 * Desktop: tabel; layar kecil: kartu. Dipakai admin dan supir.
 */
export function DaftarInspeksi({
  basePath,
  tampilkanSupir,
}: {
  basePath: string;
  tampilkanSupir: boolean;
}) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const [sort, setSort] = useState<SortKey>('waktu');
  const [arah, setArah] = useState<'asc' | 'desc'>('desc');

  const { data, isLoading, isError, refetch } = useInspeksiList({
    page,
    pageSize: 15,
    q: q || undefined,
    status: status || undefined,
    dari: dari || undefined,
    sampai: sampai || undefined,
    sort,
    arah,
  });

  const resetHalaman = () => setPage(1);

  const toggleSort = (key: SortKey) => {
    if (sort === key) {
      setArah((a) => (a === 'desc' ? 'asc' : 'desc'));
    } else {
      setSort(key);
      setArah('desc');
    }
    resetHalaman();
  };

  const HeaderSort = ({ label, kolom, className }: { label: string; kolom: SortKey; className?: string }) => (
    <button
      type="button"
      onClick={() => toggleSort(kolom)}
      className={cn(
        'inline-flex items-center gap-1 uppercase tracking-wider hover:text-slate-800',
        sort === kolom ? 'text-primary-700' : '',
        className,
      )}
    >
      {label}
      <ArrowUpDown className={cn('size-3', sort === kolom && arah === 'asc' && 'rotate-180')} />
    </button>
  );

  return (
    <Card>
      {/* Bilah filter — grid di mobile, sebaris di layar lebar */}
      <div className="grid grid-cols-2 gap-2 border-b border-slate-200 p-3 sm:flex sm:flex-wrap sm:items-center">
        <div className="relative col-span-2 sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              resetHalaman();
            }}
            placeholder="Cari nomor RC / plat / PO…"
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            resetHalaman();
          }}
          className="sm:w-40"
        >
          <option value="">Semua Status</option>
          <option value="LAYAK">Layak Jalan</option>
          <option value="PERINGATAN">Peringatan</option>
          <option value="TIDAK_LAYAK">Tidak Layak</option>
        </Select>
        <div className="col-span-2 flex items-center gap-1.5 sm:col-span-1">
          <Input
            type="date"
            value={dari}
            onChange={(e) => {
              setDari(e.target.value);
              resetHalaman();
            }}
            aria-label="Dari tanggal"
          />
          <span className="shrink-0 text-xs text-slate-400">s.d.</span>
          <Input
            type="date"
            value={sampai}
            onChange={(e) => {
              setSampai(e.target.value);
              resetHalaman();
            }}
            aria-label="Sampai tanggal"
          />
        </div>
      </div>

      {isLoading ? (
        <TabelSkeleton />
      ) : isError || !data ? (
        <ErrorState onRetry={() => refetch()} />
      ) : data.rows.length === 0 ? (
        <EmptyState
          title="Tidak ada inspeksi ditemukan"
          description="Coba ubah kata kunci atau filter tanggal."
        />
      ) : (
        <>
          {/* Layar kecil: kartu */}
          <div className="divide-y divide-slate-100 md:hidden">
            {data.rows.map((row) => (
              <Link
                key={row.id}
                href={`${basePath}/${row.id}`}
                className="block px-4 py-3.5 transition-colors active:bg-slate-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-primary-700">{row.nomor}</span>
                  <StatusBadge status={row.statusFinal} />
                </div>
                <p className="mt-1.5 text-sm">
                  <span className="font-mono font-semibold">{row.kendaraan.nomorPolisi}</span>
                  <span className="text-slate-500"> · {row.kendaraan.namaPO}</span>
                </p>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {tampilkanSupir && `${row.supir.user.nama} · `}
                    {formatWaktu(row.waktuSubmit)}
                  </span>
                  <span className="tnum font-bold text-slate-700">{row.skorPersen}%</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Layar lebar: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <THead>
                <Th>Nomor</Th>
                <Th>
                  <HeaderSort label="Waktu" kolom="waktu" />
                </Th>
                <Th>Kendaraan</Th>
                {tampilkanSupir && <Th>Supir</Th>}
                <Th>Lokasi</Th>
                <Th className="text-right">Durasi</Th>
                <Th className="text-right">
                  <HeaderSort label="Skor" kolom="skor" />
                </Th>
                <Th>Status</Th>
              </THead>
              <TBody>
                {data.rows.map((row) => (
                  <Tr key={row.id}>
                    <Td>
                      <Link
                        href={`${basePath}/${row.id}`}
                        className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                      >
                        {row.nomor}
                      </Link>
                    </Td>
                    <Td className="whitespace-nowrap text-xs">{formatWaktu(row.waktuSubmit)}</Td>
                    <Td>
                      <span className="font-mono text-xs font-semibold">{row.kendaraan.nomorPolisi}</span>
                      <span className="block text-xs text-slate-400">
                        {row.kendaraan.namaPO} · {row.kendaraan.merk} {row.kendaraan.model}
                      </span>
                    </Td>
                    {tampilkanSupir && <Td className="text-xs">{row.supir.user.nama}</Td>}
                    <Td className="text-xs">{row.lokasiNama}</Td>
                    <Td className="tnum whitespace-nowrap text-right text-xs">{formatDurasi(row.durasiDetik)}</Td>
                    <Td className="tnum text-right font-semibold">{row.skorPersen}%</Td>
                    <Td>
                      <StatusBadge status={row.statusFinal} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}
    </Card>
  );
}
