'use client';

import { Check, X } from 'lucide-react';
import type { ItemUji } from '@/lib/inspeksi/form-items';
import type { IsianItem } from './draft';
import { cn } from '@/lib/cn';

/**
 * Kontrol isian satu parameter uji. Tiga pola:
 * - radio_status / radio_sim : Ada & Berlaku | Tidak Berlaku | Tidak Ada
 * - toggle_basic             : Baik | Bermasalah
 * - toggle_lr                : Baik | Bermasalah + tandai sisi kanan/kiri
 */
export function ItemInput({
  item,
  isian,
  onChange,
}: {
  item: ItemUji;
  isian: IsianItem | undefined;
  onChange: (patch: IsianItem) => void;
}) {
  const kondisi = isian?.kondisi;

  const TombolPilihan = ({
    aktif,
    tone,
    label,
    onClick,
  }: {
    aktif: boolean;
    tone: 'ok' | 'fail' | 'netral';
    label: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex min-h-9 grow items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
        aktif && tone === 'ok' && 'border-green-600 bg-green-600 text-white',
        aktif && tone === 'fail' && 'border-red-600 bg-red-600 text-white',
        aktif && tone === 'netral' && 'border-amber-500 bg-amber-500 text-white',
        !aktif && 'border-slate-300 bg-white text-slate-600 hover:border-slate-400',
      )}
    >
      {aktif && (tone === 'ok' ? <Check className="size-3.5" /> : <X className="size-3.5" />)}
      {label}
    </button>
  );

  if (item.tipe === 'radio_status' || item.tipe === 'radio_sim') {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <TombolPilihan
            aktif={kondisi === 'ada_berlaku'}
            tone="ok"
            label="Ada & Berlaku"
            onClick={() => onChange({ kondisi: 'ada_berlaku' })}
          />
          <TombolPilihan
            aktif={kondisi === 'tidak_berlaku'}
            tone="netral"
            label="Tidak Berlaku"
            onClick={() => onChange({ kondisi: 'tidak_berlaku' })}
          />
          <TombolPilihan
            aktif={kondisi === 'tidak_ada'}
            tone="fail"
            label="Tidak Ada"
            onClick={() => onChange({ kondisi: 'tidak_ada' })}
          />
        </div>
        {item.tipe === 'radio_sim' && kondisi === 'ada_berlaku' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Golongan:</span>
            {['B1 Umum', 'B2 Umum'].map((gol) => (
              <button
                key={gol}
                type="button"
                onClick={() => onChange({ keterangan: gol })}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors',
                  isian?.keterangan === gol
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400',
                )}
              >
                {gol}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // toggle_basic & toggle_lr
  const adalahLR = item.tipe === 'toggle_lr';
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        <TombolPilihan
          aktif={kondisi === 'ok'}
          tone="ok"
          label={item.okLabel ?? 'Baik'}
          onClick={() =>
            onChange({ kondisi: 'ok', detailKanan: undefined, detailKiri: undefined })
          }
        />
        <TombolPilihan
          aktif={kondisi === 'fail'}
          tone="fail"
          label={item.failLabel ?? 'Bermasalah'}
          onClick={() =>
            onChange(
              adalahLR
                ? { kondisi: 'fail', detailKanan: isian?.detailKanan ?? true, detailKiri: isian?.detailKiri ?? true }
                : { kondisi: 'fail' },
            )
          }
        />
      </div>

      {adalahLR && kondisi === 'fail' && (
        <div className="rounded-lg border border-red-200 bg-red-50/60 p-2.5">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-red-700">
            Sisi mana yang bermasalah?
          </p>
          <div className="flex gap-3">
            {(
              [
                ['Kanan', 'detailKanan'],
                ['Kiri', 'detailKiri'],
              ] as const
            ).map(([label, kunci]) => (
              <label key={kunci} className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={isian?.[kunci] === false}
                  onChange={(e) => onChange({ [kunci]: e.target.checked ? false : true })}
                  className="size-4 rounded border-slate-300 accent-red-600"
                />
                {label} bermasalah
              </label>
            ))}
          </div>
          {isian?.detailKanan !== false && isian?.detailKiri !== false && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">
              Tandai minimal satu sisi.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
