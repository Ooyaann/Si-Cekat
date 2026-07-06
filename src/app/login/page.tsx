'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, Clock3, FileCheck2, ShieldCheck } from 'lucide-react';
import { api, ApiFetchError } from '@/lib/api/client';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';

type Mode = 'supir' | 'admin';

function FormLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>('supir');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const gantiMode = (m: Mode) => {
    setMode(m);
    setIdentifier('');
    setPassword('');
    setError('');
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
        <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary-950">
          <ShieldCheck className="size-6 text-white" />
        </span>
        <h1 className="text-xl font-bold text-slate-900">SI-CEKAT</h1>
        <p className="text-sm text-slate-500">Sistem Informasi Cek Kelaikan Angkutan Transportasi</p>
      </div>

      <h2 className="text-lg font-bold text-slate-900">Masuk ke akun Anda</h2>
      <p className="mb-6 mt-1 text-sm text-slate-500">
        Gunakan akun yang diberikan oleh petugas administrator.
      </p>

      {/* Pilih peran */}
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
        {(['supir', 'admin'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => gantiMode(m)}
            className={cn(
              'rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition-colors',
              mode === m ? 'bg-white text-primary-800 shadow-sm' : 'text-slate-500 hover:text-slate-700',
            )}
          >
            {m === 'supir' ? 'Supir / Pengemudi' : 'Petugas Admin'}
          </button>
        ))}
      </div>

      <form onSubmit={masuk} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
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
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'supir' ? 'PIN 4-6 digit' : '••••••••'}
            autoComplete="current-password"
            inputMode={mode === 'supir' ? 'numeric' : undefined}
            required
          />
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
      <div className="hidden flex-col justify-between bg-primary-950 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/10">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <p className="font-bold tracking-wide">SI-CEKAT</p>
            <p className="text-xs text-primary-300">Sistem Informasi Cek Kelaikan Angkutan Transportasi</p>
          </div>
        </div>

        <div className="max-w-md">
          <h1 className="text-3xl font-bold leading-snug">
            Ramp check digital untuk armada yang laik jalan.
          </h1>
          <ul className="mt-8 space-y-4 text-sm text-primary-100">
            <li className="flex gap-3">
              <ShieldCheck className="size-5 shrink-0 text-primary-300" />
              31 parameter uji keselamatan sesuai formulir inspeksi resmi
            </li>
            <li className="flex gap-3">
              <FileCheck2 className="size-5 shrink-0 text-primary-300" />
              Rekapitulasi lengkap dan laporan yang transparan serta dapat diaudit
            </li>
            <li className="flex gap-3">
              <Clock3 className="size-5 shrink-0 text-primary-300" />
              Hasil kelaikan tercatat real-time, langsung terpantau petugas
            </li>
          </ul>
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
