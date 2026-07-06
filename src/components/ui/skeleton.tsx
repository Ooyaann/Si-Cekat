import { cn } from '@/lib/cn';

/** Blok skeleton dasar (pulse). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />;
}

/** Skeleton tabel: header + baris berpola, dipakai semua halaman daftar. */
export function TabelSkeleton({ baris = 6 }: { baris?: number }) {
  return (
    <div className="p-4">
      <Skeleton className="mb-4 h-8 w-full max-w-xs" />
      <div className="space-y-2.5">
        {Array.from({ length: baris }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 grow" />
            <Skeleton className="hidden h-9 w-24 sm:block" />
            <Skeleton className="hidden h-9 w-20 md:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton dashboard: grid KPI + area grafik. */
export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

/** Skeleton halaman detail: kartu ringkasan + dua kolom info. */
export function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-32" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
