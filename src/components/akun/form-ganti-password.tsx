'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { api, ApiFetchError } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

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
        <Input
          id="pw-lama"
          type="password"
          value={lama}
          onChange={(e) => setLama(e.target.value)}
          autoComplete="current-password"
          inputMode={modeSupir ? 'numeric' : undefined}
          required
        />
      </Field>
      <Field
        label={`${label} Baru`}
        htmlFor="pw-baru"
        required
        hint={modeSupir ? '4-6 digit angka' : 'Minimal 6 karakter'}
      >
        <Input
          id="pw-baru"
          type="password"
          value={baru}
          onChange={(e) => setBaru(e.target.value)}
          autoComplete="new-password"
          inputMode={modeSupir ? 'numeric' : undefined}
          required
        />
      </Field>
      <Field label={`Konfirmasi ${label} Baru`} htmlFor="pw-konfirmasi" required>
        <Input
          id="pw-konfirmasi"
          type="password"
          value={konfirmasi}
          onChange={(e) => setKonfirmasi(e.target.value)}
          autoComplete="new-password"
          inputMode={modeSupir ? 'numeric' : undefined}
          required
        />
      </Field>
      <Button type="submit" loading={loading}>
        <KeyRound className="size-4" /> Ganti {label}
      </Button>
    </form>
  );
}
