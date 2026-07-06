'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  Bus,
  CheckCircle2,
  ClipboardList,
  FileWarning,
  Gauge,
  TriangleAlert,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useInspeksiList, useStatistik } from '@/hooks/queries';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { Select } from '@/components/ui/input';
import { Table, THead, Th, TBody, Tr, Td } from '@/components/ui/table';
import { ErrorState, EmptyState } from '@/components/ui/states';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { formatTanggal, formatWaktu } from '@/lib/format';

const WARNA_STATUS = { LAYAK: '#16a34a', PERINGATAN: '#d97706', TIDAK_LAYAK: '#dc2626' };

const grid = { tampil: { transition: { staggerChildren: 0.055 } } };
const item = {
  sembunyi: { opacity: 0, y: 14 },
  tampil: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 380, damping: 30 } },
};

export default function DashboardAdminPage() {
  const [hari, setHari] = useState(30);
  const { data: stat, isLoading, isError, refetch } = useStatistik(hari);
  const { data: terbaru } = useInspeksiList({ page: 1, pageSize: 6 });

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan kelaikan armada dan aktivitas inspeksi"
        action={
          <Select value={hari} onChange={(e) => setHari(Number(e.target.value))} className="w-40">
            <option value={7}>7 hari terakhir</option>
            <option value={30}>30 hari terakhir</option>
            <option value={90}>90 hari terakhir</option>
            <option value={365}>1 tahun terakhir</option>
          </Select>
        }
      />

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError || !stat ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="space-y-5">
          {/* KPI utama */}
          <motion.div
            variants={grid}
            initial="sembunyi"
            animate="tampil"
            className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
          >
            <motion.div variants={item}>
              <StatCard
                label="Total Inspeksi"
                angka={stat.inspeksi.total}
                detail={`${stat.inspeksi.hariIni} inspeksi hari ini`}
                icon={<ClipboardList />}
                accent="blue"
                tren={stat.tren.map((t) => t.LAYAK + t.PERINGATAN + t.TIDAK_LAYAK)}
              />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Layak Jalan"
                angka={stat.inspeksi.layak}
                detail={persen(stat.inspeksi.layak, stat.inspeksi.total)}
                icon={<CheckCircle2 />}
                accent="green"
              />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Peringatan"
                angka={stat.inspeksi.peringatan}
                detail={persen(stat.inspeksi.peringatan, stat.inspeksi.total)}
                icon={<TriangleAlert />}
                accent="amber"
              />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Tidak Layak"
                angka={stat.inspeksi.tidakLayak}
                detail={persen(stat.inspeksi.tidakLayak, stat.inspeksi.total)}
                icon={<XCircle />}
                accent="red"
              />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Rata-rata Skor"
                angka={stat.inspeksi.rataSkor}
                satuan="%"
                detail="skor kepatuhan"
                icon={<Gauge />}
                accent="blue"
              />
            </motion.div>
          </motion.div>

          {/* KPI pendukung */}
          <motion.div
            variants={grid}
            initial="sembunyi"
            animate="tampil"
            className="grid grid-cols-2 gap-3 xl:grid-cols-4"
          >
            <motion.div variants={item}>
              <StatCard label="Armada Aktif" value={`${stat.armada.aktif}/${stat.armada.total}`} icon={<Bus />} />
            </motion.div>
            <motion.div variants={item}>
              <StatCard label="Supir Aktif" value={`${stat.supir.aktif}/${stat.supir.total}`} icon={<Users />} />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Dokumen Bermasalah"
                angka={stat.dokumen.kedaluwarsa + stat.dokumen.segeraHabis}
                detail={`${stat.dokumen.kedaluwarsa} kedaluwarsa · ${stat.dokumen.segeraHabis} segera habis`}
                icon={<FileWarning />}
                accent={stat.dokumen.kedaluwarsa > 0 ? 'red' : stat.dokumen.segeraHabis > 0 ? 'amber' : 'slate'}
              />
            </motion.div>
            <motion.div variants={item}>
              <StatCard
                label="Perbaikan Menunggu"
                angka={stat.perbaikan.menunggu}
                icon={<Wrench />}
                accent={stat.perbaikan.menunggu > 0 ? 'amber' : 'slate'}
              />
            </motion.div>
          </motion.div>

          {/* Tren harian */}
          <Card>
            <CardHeader
              title="Tren Hasil Inspeksi"
              description={`Jumlah inspeksi per hari berdasarkan status, ${hari} hari terakhir`}
            />
            <CardBody>
              {stat.tren.length === 0 ? (
                <EmptyState title="Belum ada inspeksi pada periode ini" />
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stat.tren} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis
                        dataKey="tanggal"
                        tickFormatter={(v: string) => formatTanggal(v).slice(0, 6)}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={{ stroke: '#e2e8f0' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: '#64748b' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        labelFormatter={(v) => formatTanggal(String(v))}
                        contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="LAYAK" name="Layak" stackId="a" fill={WARNA_STATUS.LAYAK} />
                      <Bar dataKey="PERINGATAN" name="Peringatan" stackId="a" fill={WARNA_STATUS.PERINGATAN} />
                      <Bar
                        dataKey="TIDAK_LAYAK"
                        name="Tidak Layak"
                        stackId="a"
                        fill={WARNA_STATUS.TIDAK_LAYAK}
                        radius={[3, 3, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardBody>
          </Card>

          {/* Inspeksi terbaru */}
          <Card>
            <CardHeader
              title="Inspeksi Terbaru"
              action={
                <Link href="/admin/inspeksi" className="text-xs font-semibold text-primary-700 hover:underline">
                  Lihat semua
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <Table>
                <THead>
                  <Th>Nomor</Th>
                  <Th>Waktu</Th>
                  <Th>Kendaraan</Th>
                  <Th>Supir</Th>
                  <Th className="text-right">Skor</Th>
                  <Th>Status</Th>
                </THead>
                <TBody>
                  {(terbaru?.rows ?? []).map((row) => (
                    <Tr key={row.id}>
                      <Td>
                        <Link
                          href={`/admin/inspeksi/${row.id}`}
                          className="font-mono text-xs font-semibold text-primary-700 hover:underline"
                        >
                          {row.nomor}
                        </Link>
                      </Td>
                      <Td className="whitespace-nowrap text-xs">{formatWaktu(row.waktuSubmit)}</Td>
                      <Td>
                        <span className="font-mono text-xs font-semibold">{row.kendaraan.nomorPolisi}</span>
                        <span className="block text-xs text-slate-400">{row.kendaraan.namaPO}</span>
                      </Td>
                      <Td className="text-xs">{row.supir.user.nama}</Td>
                      <Td className="tnum text-right font-semibold">{row.skorPersen}%</Td>
                      <Td>
                        <StatusBadge status={row.statusFinal} />
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
              {terbaru && terbaru.rows.length === 0 && (
                <EmptyState title="Belum ada inspeksi" description="Inspeksi yang dikirim supir akan muncul di sini." />
              )}
            </div>
          </Card>
        </div>
      )}
    </>
  );
}

function persen(bagian: number, total: number): string {
  if (total === 0) return '0% dari total';
  return `${Math.round((bagian / total) * 100)}% dari total`;
}
