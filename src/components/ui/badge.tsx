import { cn } from '@/lib/cn';

export type BadgeTone = 'green' | 'amber' | 'red' | 'blue' | 'slate';

const TONE: Record<BadgeTone, string> = {
  green: 'bg-green-50 text-green-700 ring-green-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  blue: 'bg-primary-50 text-primary-700 ring-primary-600/20',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export function Badge({
  tone = 'slate',
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset',
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Badge status hasil inspeksi — konsisten di tabel, detail, dan dashboard. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const peta: Record<string, { tone: BadgeTone; label: string }> = {
    LAYAK: { tone: 'green', label: 'Layak Jalan' },
    PERINGATAN: { tone: 'amber', label: 'Peringatan' },
    TIDAK_LAYAK: { tone: 'red', label: 'Tidak Layak' },
  };
  const info = peta[status] ?? { tone: 'slate' as BadgeTone, label: status };
  return (
    <Badge tone={info.tone} className={className}>
      {info.label}
    </Badge>
  );
}

/** Badge status masa berlaku dokumen. */
export function DokumenBadge({ status, className }: { status: string; className?: string }) {
  const peta: Record<string, { tone: BadgeTone; label: string }> = {
    AKTIF: { tone: 'green', label: 'Aktif' },
    SEGERA_HABIS: { tone: 'amber', label: 'Segera Habis' },
    KEDALUWARSA: { tone: 'red', label: 'Kedaluwarsa' },
    BELUM_DIISI: { tone: 'slate', label: 'Belum Diisi' },
  };
  const info = peta[status] ?? { tone: 'slate' as BadgeTone, label: status };
  return (
    <Badge tone={info.tone} className={className}>
      {info.label}
    </Badge>
  );
}
