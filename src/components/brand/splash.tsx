'use client';

import { useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LogoMark } from '@/components/brand/logo';

const KUNCI = 'sicekat_splash_tampil';

/**
 * Splash bermerek singkat — tampil sekali per sesi browser.
 * Untuk sesi yang sama, dihapus sebelum paint (tidak berkedip).
 */
export function Splash() {
  const [tampil, setTampil] = useState(true);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (sessionStorage.getItem(KUNCI)) {
      setTampil(false);
      return;
    }
    sessionStorage.setItem(KUNCI, '1');
    const timer = setTimeout(() => setTampil(false), reduceMotion ? 500 : 1300);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {tampil && (
        <motion.div
          key="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-primary-950"
          aria-hidden
        >
          <motion.div
            initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <LogoMark dark className="size-20" />
          </motion.div>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="mt-4 text-lg font-bold tracking-[0.25em] text-white"
          >
            SI-CEKAT
          </motion.p>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.4 }}
            className="mt-1 text-[11px] text-primary-300"
          >
            Sistem Informasi Cek Kelaikan Angkutan Transportasi
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
