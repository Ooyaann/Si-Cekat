import { cn } from '@/lib/cn';

/** Kartu KPI dashboard: angka besar tabular + label pendek + aksen tipis. */
export function StatCard({
  label,
  value,
  detail,
  icon,
  accent = 'slate',
}: {
  label: string;
  value: React.ReactNode;
  detail?: string;
  icon?: React.ReactNode;
  accent?: 'green' | 'amber' | 'red' | 'blue' | 'slate';
}) {
  const AKSEN: Record<string, string> = {
    green: 'bg-green-100 text-green-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-primary-100 text-primary-700',
    slate: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
        {icon && <span className={cn('rounded-lg p-1.5 [&>svg]:size-4', AKSEN[accent])}>{icon}</span>}
      </div>
      <p className="tnum mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}
