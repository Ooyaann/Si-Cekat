'use client';

import { useState } from 'react';
import { useAuditList } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { formatWaktu } from '@/lib/format';

const LABEL_AKSI: Record<string, { label: string; tone: BadgeTone }> = {
  CREATE: { label: 'Tambah', tone: 'green' },
  UPDATE: { label: 'Ubah', tone: 'blue' },
  DELETE: { label: 'Hapus', tone: 'red' },
  LOGIN: { label: 'Login', tone: 'slate' },
  LOGOUT: { label: 'Logout', tone: 'slate' },
  GANTI_PASSWORD: { label: 'Ganti Sandi', tone: 'amber' },
};

const LABEL_ENTITAS: Record<string, string> = {
  auth: 'Autentikasi',
  inspeksi: 'Inspeksi',
  kendaraan: 'Armada',
  supir: 'Supir',
  perbaikan: 'Perbaikan',
  pengaturan: 'Pengaturan',
  'akun-admin': 'Akun Admin',
};

function ringkasDetail(detail: Record<string, unknown> | null): string {
  if (!detail) return '';
  const teks = Object.entries(detail)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
    .join(' · ');
  return teks.length > 90 ? `${teks.slice(0, 90)}…` : teks;
}

export default function RiwayatAktivitasPage() {
  const [page, setPage] = useState(1);
  const [entitas, setEntitas] = useState('');
  const [aksi, setAksi] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  const { data, isLoading, isError, refetch } = useAuditList({
    page,
    entitas: entitas || undefined,
    aksi: aksi || undefined,
    dari: dari || undefined,
    sampai: sampai || undefined,
  });

  const resetHalaman = () => setPage(1);

  return (
    <>
      <PageHeader
        title="Riwayat Aktivitas"
        description="Jejak audit seluruh aksi di sistem — siapa melakukan apa dan kapan"
      />

      <Card>
        <div className="grid grid-cols-2 gap-2 border-b border-slate-200 p-3 sm:flex sm:flex-wrap sm:items-center">
          <Select
            value={entitas}
            onChange={(e) => {
              setEntitas(e.target.value);
              resetHalaman();
            }}
            className="sm:w-40"
          >
            <option value="">Semua Entitas</option>
            {Object.entries(LABEL_ENTITAS).map(([nilai, label]) => (
              <option key={nilai} value={nilai}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            value={aksi}
            onChange={(e) => {
              setAksi(e.target.value);
              resetHalaman();
            }}
            className="sm:w-36"
          >
            <option value="">Semua Aksi</option>
            {Object.entries(LABEL_AKSI).map(([nilai, info]) => (
              <option key={nilai} value={nilai}>
                {info.label}
              </option>
            ))}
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
          <EmptyState title="Belum ada aktivitas tercatat" description="Coba longgarkan filter." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <THead>
                  <Th>Waktu</Th>
                  <Th>Pengguna</Th>
                  <Th>Aksi</Th>
                  <Th>Entitas</Th>
                  <Th>Detail</Th>
                </THead>
                <TBody>
                  {data.rows.map((row) => {
                    const infoAksi = LABEL_AKSI[row.aksi] ?? { label: row.aksi, tone: 'slate' as BadgeTone };
                    return (
                      <Tr key={row.id}>
                        <Td className="tnum whitespace-nowrap text-xs">{formatWaktu(row.createdAt)}</Td>
                        <Td>
                          {row.user ? (
                            <>
                              <span className="text-xs font-medium">{row.user.nama}</span>
                              <span className="block font-mono text-[11px] text-slate-400">
                                {row.user.username} · {row.user.role === 'ADMIN' ? 'Admin' : 'Supir'}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">Sistem</span>
                          )}
                        </Td>
                        <Td>
                          <Badge tone={infoAksi.tone}>{infoAksi.label}</Badge>
                        </Td>
                        <Td className="text-xs">
                          {LABEL_ENTITAS[row.entitas] ?? row.entitas}
                          {row.entitasId && (
                            <span className="block font-mono text-[10px] text-slate-400">{row.entitasId}</span>
                          )}
                        </Td>
                        <Td className="max-w-md text-xs text-slate-500">{ringkasDetail(row.detail)}</Td>
                      </Tr>
                    );
                  })}
                </TBody>
              </Table>
            </div>
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
          </>
        )}
      </Card>
    </>
  );
}
