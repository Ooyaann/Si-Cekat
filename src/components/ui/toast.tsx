'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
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
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}
