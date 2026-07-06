'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, FileClock, Trash2 } from 'lucide-react';
import { adaDraftTersimpan, hapusDraftTersimpan } from '@/components/inspeksi/form/draft';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

/** Pengingat di beranda supir bila ada draft inspeksi yang belum dikirim. */
export function BannerDraft() {
  const [ada, setAda] = useState(false);
  const [konfirmasi, setKonfirmasi] = useState(false);

  useEffect(() => {
    setAda(adaDraftTersimpan());
  }, []);

  if (!ada) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 rounded-xl border border-primary-200 bg-primary-50 p-4"
      >
        <FileClock className="size-5 shrink-0 text-primary-700" />
        <div className="min-w-0 grow">
          <p className="text-sm font-semibold text-primary-900">Ada draft inspeksi yang belum dikirim</p>
          <p className="text-xs text-primary-700/80">Isian Anda tersimpan otomatis di perangkat ini.</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/supir/inspeksi/baru"
            className="inline-flex items-center gap-1 rounded-lg bg-primary-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary-800"
          >
            Lanjutkan <ArrowRight className="size-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setKonfirmasi(true)}
            aria-label="Buang draft"
            title="Buang draft"
            className="rounded-lg p-2 text-primary-400 transition-colors hover:bg-primary-100 hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </motion.div>

      <ConfirmDialog
        open={konfirmasi}
        onClose={() => setKonfirmasi(false)}
        onConfirm={() => {
          hapusDraftTersimpan();
          setAda(false);
          setKonfirmasi(false);
        }}
        title="Buang Draft Inspeksi?"
        confirmLabel="Ya, buang"
        message="Seluruh isian draft di perangkat ini akan dihapus dan tidak bisa dikembalikan."
      />
    </>
  );
}
