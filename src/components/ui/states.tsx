import { Loader2, Inbox, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/cn';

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
      <Inbox className="mb-1 size-8 text-slate-300" />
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
