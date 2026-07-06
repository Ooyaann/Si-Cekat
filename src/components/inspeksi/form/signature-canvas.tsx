'use client';

import { useEffect, useRef, useState } from 'react';
import { Eraser } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Kanvas tanda tangan berbasis pointer events (mouse + sentuh).
 * Hasil disimpan sebagai data URL PNG transparan (cocok ditempel ke PDF).
 */
export function SignatureCanvas({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const menggambar = useRef(false);
  const adaGoresan = useRef(false);
  const [kosong, setKosong] = useState(!value);

  // Siapkan ukuran kanvas sesuai lebar kontainer (retina-aware)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const skala = window.devicePixelRatio || 1;
    canvas.width = rect.width * skala;
    canvas.height = rect.height * skala;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(skala, skala);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';

    // Muat tanda tangan tersimpan (mis. kembali dari langkah lain)
    if (value) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        adaGoresan.current = true;
        setKosong(false);
      };
      img.src = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const posisi = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const mulai = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    menggambar.current = true;
    const ctx = e.currentTarget.getContext('2d')!;
    const { x, y } = posisi(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const gerak = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!menggambar.current) return;
    const ctx = e.currentTarget.getContext('2d')!;
    const { x, y } = posisi(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    adaGoresan.current = true;
    setKosong(false);
  };

  const selesai = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!menggambar.current) return;
    menggambar.current = false;
    if (adaGoresan.current) {
      onChange(e.currentTarget.toDataURL('image/png'));
    }
  };

  const hapus = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    adaGoresan.current = false;
    setKosong(true);
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
          onPointerDown={mulai}
          onPointerMove={gerak}
          onPointerUp={selesai}
          onPointerCancel={selesai}
          aria-label="Area tanda tangan"
        />
        {kosong && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-slate-400">
            Goreskan tanda tangan Anda di sini
          </p>
        )}
      </div>
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={hapus} disabled={kosong}>
          <Eraser className="size-3.5" /> Ulangi
        </Button>
      </div>
    </div>
  );
}
