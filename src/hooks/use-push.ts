'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api/client';

/**
 * Kelola langganan Web Push di perangkat ini: registrasi service worker,
 * subscribe/unsubscribe, dan sinkronisasi status dengan izin browser.
 */

const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

type StatusPush = 'memuat' | 'tak-didukung' | 'nonaktif' | 'aktif' | 'diblokir';

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const buffer = new ArrayBuffer(raw.length);
  const arr = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

const didukung =
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

export function usePush() {
  const [status, setStatus] = useState<StatusPush>('memuat');
  const [sibuk, setSibuk] = useState(false);

  const dikonfigurasi = Boolean(VAPID_PUBLIC);

  const sinkron = useCallback(async () => {
    if (!didukung || !dikonfigurasi) {
      setStatus('tak-didukung');
      return;
    }
    if (Notification.permission === 'denied') {
      setStatus('diblokir');
      return;
    }
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      setStatus(sub ? 'aktif' : 'nonaktif');
    } catch {
      setStatus('nonaktif');
    }
  }, [dikonfigurasi]);

  useEffect(() => {
    sinkron();
  }, [sinkron]);

  const aktifkan = useCallback(async () => {
    if (!didukung || !dikonfigurasi) return;
    setSibuk(true);
    try {
      const izin = await Notification.requestPermission();
      if (izin !== 'granted') {
        setStatus(izin === 'denied' ? 'diblokir' : 'nonaktif');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC!),
      });
      const json = sub.toJSON();
      await api.post('/api/push/subscribe', {
        endpoint: json.endpoint,
        keys: json.keys,
      });
      setStatus('aktif');
    } catch (err) {
      console.error('[push] gagal aktifkan:', err);
      await sinkron();
    } finally {
      setSibuk(false);
    }
  }, [dikonfigurasi, sinkron]);

  const matikan = useCallback(async () => {
    setSibuk(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      if (sub) {
        // Hapus di server (endpoint DELETE menerima body JSON) lalu di browser
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
        await sub.unsubscribe();
      }
      setStatus('nonaktif');
    } catch (err) {
      console.error('[push] gagal matikan:', err);
    } finally {
      setSibuk(false);
    }
  }, []);

  return { status, sibuk, didukung: didukung && dikonfigurasi, aktifkan, matikan };
}
