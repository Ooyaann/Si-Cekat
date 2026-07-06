'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

type ToastTone = 'sukses' | 'peringatan' | 'gagal';

interface ToastItem {
  id: number;
  tone: ToastTone;
  pesan: string;
}

const ToastContext = createContext<{ toast: (tone: ToastTone, pesan: string) => void } | null>(null);

const IKON: Record<ToastTone, React.ReactNode> = {
  sukses: <CheckCircle2 className="size-5 text-green-600" />,
  peringatan: <AlertTriangle className="size-5 text-amber-600" />,
  gagal: <XCircle className="size-5 text-red-600" />,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const toast = useCallback((tone: ToastTone, pesan: string) => {
    const id = ++idRef.current;
    setItems((prev) => [...prev, { id, tone, pesan }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-4">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-xl border bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-lg',
              item.tone === 'sukses' && 'border-green-200',
              item.tone === 'peringatan' && 'border-amber-200',
              item.tone === 'gagal' && 'border-red-200',
            )}
          >
            {IKON[item.tone]}
            <span className="grow">{item.pesan}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}
