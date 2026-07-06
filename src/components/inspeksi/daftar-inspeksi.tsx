'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useInspeksiList } from '@/hooks/queries';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui/states';
import { formatDurasi, formatWaktu } from '@/lib/format';

/**
 * Daftar inspeksi dengan filter + paginasi.
 * Dipakai admin (semua data, kolom supir tampil) dan supir (data sendiri).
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

  const { data, isLoading, isError, refetch } = useInspeksiList({
    page,
    pageSize: 15,
    q: q || undefined,
    status: status || undefined,
    dari: dari || undefined,
    sampai: sampai || undefined,
  });

  const resetHalaman = () => setPage(1);

  return (
    <Card>
      {/* Bilah filter */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
        <div className="relative min-w-52 grow sm:grow-0">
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
          className="w-40"
        >
          <option value="">Semua Status</option>
          <option value="LAYAK">Layak Jalan</option>
          <option value="PERINGATAN">Peringatan</option>
          <option value="TIDAK_LAYAK">Tidak Layak</option>
        </Select>
        <div className="flex items-center gap-1.5">
          <Input
            type="date"
            value={dari}
            onChange={(e) => {
              setDari(e.target.value);
              resetHalaman();
            }}
            className="w-38"
            aria-label="Dari tanggal"
          />
          <span className="text-xs text-slate-400">s.d.</span>
          <Input
            type="date"
            value={sampai}
            onChange={(e) => {
              setSampai(e.target.value);
              resetHalaman();
            }}
            className="w-38"
            aria-label="Sampai tanggal"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <ErrorState onRetry={() => refetch()} />
      ) : data.rows.length === 0 ? (
        <EmptyState
          title="Tidak ada inspeksi ditemukan"
          description="Coba ubah kata kunci atau filter tanggal."
        />
      ) : (
        <>
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <Th>Nomor</Th>
                <Th>Waktu</Th>
                <Th>Kendaraan</Th>
                {tampilkanSupir && <Th>Supir</Th>}
                <Th>Lokasi</Th>
                <Th className="text-right">Durasi</Th>
                <Th className="text-right">Skor</Th>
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
