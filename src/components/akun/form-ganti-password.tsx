'use client';

import { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { api, ApiFetchError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

/** Input password dengan tombol lihat/sembunyikan. */
function InputRahasia({
  id,
  value,
  onChange,
  numeric,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  numeric: boolean;
  autoComplete: string;
}) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={lihat ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        inputMode={numeric ? 'numeric' : undefined}
        className="pr-11"
        required
      />
      <button
        type="button"
        onClick={() => setLihat((v) => !v)}
        aria-label={lihat ? 'Sembunyikan' : 'Lihat'}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:text-slate-600"
      >
        {lihat ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
      </button>
    </div>
  );
}

/** Form ganti password (admin) / PIN (supir) milik sendiri. */
export function FormGantiPassword({ modeSupir }: { modeSupir: boolean }) {
  const [lama, setLama] = useState('');
  const [baru, setBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const label = modeSupir ? 'PIN' : 'Password';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (baru !== konfirmasi) {
      setError(`Konfirmasi ${label} tidak sama`);
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/auth/password', { passwordLama: lama, passwordBaru: baru });
      toast('sukses', `${label} berhasil diganti`);
      setLama('');
      setBaru('');
      setKonfirmasi('');
    } catch (err) {
      setError(err instanceof ApiFetchError ? err.message : 'Gagal mengganti kata sandi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}
      <Field label={`${label} Saat Ini`} htmlFor="pw-lama" required>
        <InputRahasia id="pw-lama" value={lama} onChange={setLama} numeric={modeSupir} autoComplete="current-password" />
      </Field>
      <Field
        label={`${label} Baru`}
        htmlFor="pw-baru"
        required
        hint={modeSupir ? '4-6 digit angka' : 'Minimal 6 karakter'}
      >
        <InputRahasia id="pw-baru" value={baru} onChange={setBaru} numeric={modeSupir} autoComplete="new-password" />
      </Field>
      <Field label={`Konfirmasi ${label} Baru`} htmlFor="pw-konfirmasi" required>
        <InputRahasia
          id="pw-konfirmasi"
          value={konfirmasi}
          onChange={setKonfirmasi}
          numeric={modeSupir}
          autoComplete="new-password"
        />
      </Field>
      <Button type="submit" loading={loading}>
        <KeyRound className="size-4" /> Ganti {label}
      </Button>
    </form>
  );
}
