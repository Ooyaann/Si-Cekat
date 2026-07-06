import { Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Ilustrasi garis kustom: papan periksa + bus kecil, untuk daftar kosong. */
function IlustrasiKosong() {
  return (
    <svg viewBox="0 0 120 84" className="mb-2 h-20 w-28" fill="none" aria-hidden>
      <g stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round">
        {/* Papan klip */}
        <rect x="30" y="10" width="60" height="66" rx="7" />
        <rect x="48" y="4" width="24" height="12" rx="4" fill="#f1f5f9" />
        {/* Baris isian */}
        <path d="M42 32 h22 M42 44 h36 M42 56 h28" opacity="0.8" />
        {/* Centang kecil */}
        <path d="M72 30 l3 3 l6 -6" stroke="#94a3b8" />
      </g>
      {/* Bus mini di sudut */}
      <g stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
        <rect x="84" y="52" width="30" height="20" rx="5" fill="#f8fafc" />
        <path d="M84 62 h30" opacity="0.7" />
        <circle cx="92" cy="74" r="3.5" fill="#f8fafc" />
        <circle cx="106" cy="74" r="3.5" fill="#f8fafc" />
      </g>
    </svg>
  );
}

/** Placeholder saat data dimuat. */
export function LoadingState({ label = 'Memuat data…', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-14 text-slate-400', className)}>
      <Loader2 className="size-6 animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

/** Placeholder saat daftar kosong. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-1 py-14 text-center', className)}>
      <IlustrasiKosong />
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {description && <p className="max-w-sm text-xs text-slate-500">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/** Placeholder saat request gagal. */
export function ErrorState({
  message = 'Gagal memuat data',
  onRetry,
  className,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-14 text-center', className)}>
      <AlertTriangle className="size-7 text-amber-500" />
      <p className="text-sm font-medium text-slate-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="text-xs font-semibold text-primary-700 hover:underline"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
