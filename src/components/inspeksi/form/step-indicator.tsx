'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

const LANGKAH = ['Kendaraan', 'Administrasi', 'Teknis Utama', 'Penunjang', 'Finalisasi', 'Review'];

export function StepIndicator({ aktif }: { aktif: number }) {
  return (
    <ol className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1">
      {LANGKAH.map((label, i) => {
        const nomor = i + 1;
        const selesai = nomor < aktif;
        const sekarang = nomor === aktif;
        return (
          <li key={label} className="flex shrink-0 items-center gap-1">
            <span
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold',
                sekarang && 'bg-primary-700 text-white',
                selesai && 'bg-green-100 text-green-800',
                !sekarang && !selesai && 'bg-slate-100 text-slate-400',
              )}
            >
              <span
                className={cn(
                  'flex size-4 items-center justify-center rounded-full text-[10px]',
                  sekarang && 'bg-white/20',
                  selesai && 'bg-green-600 text-white',
                  !sekarang && !selesai && 'bg-slate-200',
                )}
              >
                {selesai ? <Check className="size-2.5" /> : nomor}
              </span>
              {label}
            </span>
            {i < LANGKAH.length - 1 && <span className="h-px w-3 bg-slate-200" />}
          </li>
        );
      })}
    </ol>
  );
}
