'use client';

import { useState } from 'react';
import { usePelacakDokumen } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { Card } from '@/components/ui/card';
import { DokumenBadge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { TabelSkeleton } from '@/components/ui/skeleton';
import { LABEL_JENIS_DOKUMEN, formatTanggal } from '@/lib/format';
import { cn } from '@/lib/cn';

type Tab = 'kendaraan' | 'sim';

export default function PelacakDokumenPage() {
  const [tab, setTab] = useState<Tab>('kendaraan');
  const [filterStatus, setFilterStatus] = useState('');
  const { data, isLoading, isError, refetch } = usePelacakDokumen();

  const dokKendaraan = (data?.dokumenKendaraan ?? []).filter(
    (d) => !filterStatus || d.status === filterStatus,
  );
  const dokSim = (data?.simSupir ?? []).filter((d) => !filterStatus || d.status === filterStatus);

  return (
    <>
      <PageHeader
        title="Pelacak Dokumen"
        description={`Masa berlaku dokumen armada dan SIM pengemudi — peringatan mulai ${data?.ambangHari ?? 30} hari sebelum habis`}
      />

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
            {(
              [
                ['kendaraan', 'Dokumen Kendaraan'],
                ['sim', 'SIM Supir'],
              ] as [Tab, string][]
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  'rounded-lg px-4 py-1.5 text-xs font-bold transition-colors',
                  tab === t ? 'bg-white text-primary-800 shadow-sm' : 'text-slate-500 hover:text-slate-700',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-44">
            <option value="">Semua Status</option>
            <option value="AKTIF">Aktif</option>
            <option value="SEGERA_HABIS">Segera Habis</option>
            <option value="KEDALUWARSA">Kedaluwarsa</option>
            <option value="BELUM_DIISI">Belum Diisi</option>
          </Select>
        </div>

        {isLoading ? (
          <TabelSkeleton />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : tab === 'kendaraan' ? (
          dokKendaraan.length === 0 ? (
            <EmptyState title="Tidak ada dokumen dengan status tersebut" />
          ) : (
            <>
            {/* Layar kecil: kartu */}
            <div className="divide-y divide-slate-100 md:hidden">
              {dokKendaraan.map((d) => (
                <div key={d.id} className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold text-slate-900">{d.nomorPolisi}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {LABEL_JENIS_DOKUMEN[d.jenis]} · {d.nomor ?? 'nomor belum diisi'}
                    </p>
                    <p className="tnum text-xs text-slate-500">s.d. {formatTanggal(d.berlakuSampai)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <DokumenBadge status={d.status} />
                    <p
                      className={cn(
                        'tnum mt-1 text-[11px] font-semibold',
                        d.sisaHari !== null && d.sisaHari <= 0 ? 'text-red-700' : 'text-slate-500',
                      )}
                    >
                      {d.sisaHari === null ? '—' : d.sisaHari <= 0 ? `${-d.sisaHari} hari lewat` : `${d.sisaHari} hari`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* Layar lebar: tabel */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <THead>
                  <Th>Armada</Th>
                  <Th>Jenis Dokumen</Th>
                  <Th>Nomor</Th>
                  <Th>Berlaku Sampai</Th>
                  <Th className="text-right">Sisa Hari</Th>
                  <Th>Status</Th>
                </THead>
                <TBody>
                  {dokKendaraan.map((d) => (
                    <Tr key={d.id}>
                      <Td>
                        <span className="font-mono text-xs font-semibold">{d.nomorPolisi}</span>
                        <span className="block text-xs text-slate-400">{d.namaPO}</span>
                      </Td>
                      <Td className="text-xs font-medium">{LABEL_JENIS_DOKUMEN[d.jenis]}</Td>
                      <Td className="font-mono text-xs">{d.nomor ?? '—'}</Td>
                      <Td className="tnum text-xs">{formatTanggal(d.berlakuSampai)}</Td>
                      <Td
                        className={cn(
                          'tnum text-right text-xs font-semibold',
                          d.sisaHari !== null && d.sisaHari <= 0
                            ? 'text-red-700'
                            : d.status === 'SEGERA_HABIS'
                              ? 'text-amber-700'
                              : 'text-slate-600',
                        )}
                      >
                        {d.sisaHari === null ? '—' : d.sisaHari <= 0 ? `${-d.sisaHari} hari lewat` : `${d.sisaHari} hari`}
                      </Td>
                      <Td>
                        <DokumenBadge status={d.status} />
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
            </>
          )
        ) : dokSim.length === 0 ? (
          <EmptyState title="Tidak ada SIM dengan status tersebut" />
        ) : (
          <>
          {/* Layar kecil: kartu */}
          <div className="divide-y divide-slate-100 md:hidden">
            {dokSim.map((d) => (
              <div key={d.supirId} className="flex items-start justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{d.nama}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {d.nomorSIM} · {d.tipeSIM}
                  </p>
                  <p className="tnum text-xs text-slate-500">s.d. {formatTanggal(d.berlakuSampai)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <DokumenBadge status={d.status} />
                  <p
                    className={cn(
                      'tnum mt-1 text-[11px] font-semibold',
                      d.sisaHari !== null && d.sisaHari <= 0 ? 'text-red-700' : 'text-slate-500',
                    )}
                  >
                    {d.sisaHari === null ? '—' : d.sisaHari <= 0 ? `${-d.sisaHari} hari lewat` : `${d.sisaHari} hari`}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {/* Layar lebar: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <THead>
                <Th>Supir</Th>
                <Th>Nomor SIM</Th>
                <Th>Golongan</Th>
                <Th>Berlaku Sampai</Th>
                <Th className="text-right">Sisa Hari</Th>
                <Th>Status</Th>
              </THead>
              <TBody>
                {dokSim.map((d) => (
                  <Tr key={d.supirId}>
                    <Td>
                      <span className="text-xs font-medium">{d.nama}</span>
                      <span className="block font-mono text-xs text-slate-400">{d.kode}</span>
                    </Td>
                    <Td className="font-mono text-xs">{d.nomorSIM}</Td>
                    <Td className="text-xs">{d.tipeSIM}</Td>
                    <Td className="tnum text-xs">{formatTanggal(d.berlakuSampai)}</Td>
                    <Td
                      className={cn(
                        'tnum text-right text-xs font-semibold',
                        d.sisaHari !== null && d.sisaHari <= 0
                          ? 'text-red-700'
                          : d.status === 'SEGERA_HABIS'
                            ? 'text-amber-700'
                            : 'text-slate-600',
                      )}
                    >
                      {d.sisaHari === null ? '—' : d.sisaHari <= 0 ? `${-d.sisaHari} hari lewat` : `${d.sisaHari} hari`}
                    </Td>
                    <Td>
                      <DokumenBadge status={d.status} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
          </>
        )}
      </Card>
    </>
  );
}
