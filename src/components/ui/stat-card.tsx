'use client';

import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/cn';

const AKSEN: Record<string, string> = {
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-primary-100 text-primary-700',
  slate: 'bg-slate-100 text-slate-600',
};

const WARNA_SPARK: Record<string, string> = {
  green: '#16a34a',
  amber: '#d97706',
  red: '#dc2626',
  blue: '#2a6697',
  slate: '#64748b',
};

/** Angka yang berhitung naik saat pertama tampil. */
function AngkaNaik({ nilai, satuan }: { nilai: number; satuan?: string }) {
  const reduceMotion = useReducedMotion();
  const [tampil, setTampil] = useState(reduceMotion ? nilai : 0);

  useEffect(() => {
    if (reduceMotion) {
      setTampil(nilai);
      return;
    }
    const kontrol = animate(0, nilai, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setTampil(Math.round(v)),
    });
    return () => kontrol.stop();
  }, [nilai, reduceMotion]);

  return (
    <>
      {tampil.toLocaleString('id-ID')}
      {satuan}
    </>
  );
}

/** Grafik garis mini tanpa sumbu — tren sekilas di dalam kartu KPI. */
function Sparkline({ data, warna }: { data: number[]; warna: string }) {
  if (data.length < 2) return null;
  const w = 96;
  const h = 28;
  const maks = Math.max(...data, 1);
  const titik = data
    .map((v, i) => `${((i / (data.length - 1)) * w).toFixed(1)},${(h - 3 - (v / maks) * (h - 6)).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-7 w-24" aria-hidden>
      <polyline
        points={titik}
        fill="none"
        stroke={warna}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Kartu KPI dashboard. `angka` (number) dianimasikan berhitung naik;
 * `value` bebas untuk nilai non-numerik (mis. "4/4").
 */
export function StatCard({
  label,
  angka,
  satuan,
  value,
  detail,
  icon,
  accent = 'slate',
  tren,
}: {
  label: string;
  angka?: number;
  satuan?: string;
  value?: React.ReactNode;
  detail?: string;
  icon?: React.ReactNode;
  accent?: 'green' | 'amber' | 'red' | 'blue' | 'slate';
  tren?: number[];
}) {
  const BORDER_AKSEN: Record<string, string> = {
    green: 'border-l-4 border-l-green-600',
    amber: 'border-l-4 border-l-amber-500',
    red: 'border-l-4 border-l-red-600',
    blue: 'border-l-4 border-l-primary-700',
    slate: 'border-l-4 border-l-slate-400',
  };

  return (
    <div className={cn("h-full flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5 duration-300", BORDER_AKSEN[accent])}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
          {icon && <span className={cn('rounded-lg p-1.5 [&>svg]:size-4', AKSEN[accent])}>{icon}</span>}
        </div>
        <div className="mt-2 flex items-end justify-between gap-2">
          <p className="tnum text-2xl font-bold text-slate-900">
            {angka !== undefined ? <AngkaNaik nilai={angka} satuan={satuan} /> : value}
          </p>
          {tren && <Sparkline data={tren} warna={WARNA_SPARK[accent]} />}
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500 min-h-4 leading-none">
        {detail || '\u00A0'}
      </p>
    </div>
  );
}
