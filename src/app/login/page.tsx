'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { api, ApiFetchError } from '@/lib/api/client';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { LogoLockup, LogoMark } from '@/components/brand/logo';
import { BlueprintBus } from '@/components/brand/blueprint-bus';

type Mode = 'supir' | 'admin';

function FormLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>('supir');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [lihatPassword, setLihatPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const gantiMode = (m: Mode) => {
    setMode(m);
    setIdentifier('');
    setPassword('');
    setError('');
    setLihatPassword(false);
  };

  const masuk = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await api.post<{ role: 'ADMIN' | 'SUPIR' }>('/api/auth/login', {
        mode,
        identifier,
        password,
      });
      const dari = searchParams.get('dari');
      const tujuan =
        dari && dari.startsWith(user.role === 'ADMIN' ? '/admin' : '/supir')
          ? dari
          : user.role === 'ADMIN'
            ? '/admin/dashboard'
            : '/supir/dashboard';
      router.replace(tujuan);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiFetchError ? err.message : 'Tidak dapat terhubung ke server');
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="mb-7 lg:hidden">
        <LogoMark className="mb-3 size-12" />
        <h1 className="text-xl font-bold text-slate-900">SI-CEKAT</h1>
        <p className="text-sm text-slate-500">Sistem Informasi Cek Kelaikan Angkutan Transportasi</p>
      </div>

      <h2 className="text-lg font-bold text-slate-900">Masuk ke akun Anda</h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        Gunakan akun yang diberikan oleh petugas administrator.
      </p>

      {/* Pilih peran */}
      <div className="relative mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
        {(['supir', 'admin'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => gantiMode(m)}
            className={cn(
              'relative rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition-colors',
              mode === m ? 'text-primary-800' : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {mode === m && (
              <motion.span
                layoutId="login-tab"
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{m === 'supir' ? 'Supir / Pengemudi' : 'Petugas Admin'}</span>
          </button>
        ))}
      </div>

      <form onSubmit={masuk} className="space-y-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </motion.div>
        )}

        <Field label={mode === 'supir' ? 'ID Supir atau Nomor SIM' : 'Username'} htmlFor="identifier" required>
          <Input
            id="identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={mode === 'supir' ? 'cth: DRV-0001 atau 8291-3321-998' : 'username admin'}
            autoComplete="username"
            required
          />
        </Field>

        <Field label={mode === 'supir' ? 'PIN' : 'Password'} htmlFor="password" required>
          <div className="relative">
            <Input
              id="password"
              type={lihatPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'supir' ? 'PIN 4-6 digit' : '••••••••'}
              autoComplete="current-password"
              inputMode={mode === 'supir' ? 'numeric' : undefined}
              className="pr-11"
              required
            />
            <button
              type="button"
              onClick={() => setLihatPassword((v) => !v)}
              aria-label={lihatPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
            >
              {lihatPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
            </button>
          </div>
        </Field>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          Masuk
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Lupa PIN atau password? Hubungi petugas administrator.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Panel identitas (desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary-950 p-10 text-white lg:flex">
        <LogoLockup dark subtitle="Sistem Informasi Cek Kelaikan Angkutan Transportasi" />

        <div className="max-w-lg">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-3xl font-bold leading-snug"
          >
            Ramp check digital untuk armada yang laik jalan.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
            className="mt-3 max-w-md text-sm leading-relaxed text-primary-200"
          >
            31 parameter uji sesuai formulir resmi, dinilai otomatis oleh sistem, tercatat permanen,
            dan terpantau petugas secara real-time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.25 }}
          >
            <BlueprintBus className="mt-8 w-full max-w-md" />
          </motion.div>
        </div>

        <p className="text-xs text-primary-400">
          Keselamatan transportasi dimulai dari pemeriksaan yang jujur.
        </p>
      </div>

      {/* Panel form */}
      <div className="flex items-center justify-center bg-white px-6 py-10">
        <Suspense>
          <FormLogin />
        </Suspense>
      </div>
    </div>
  );
}
