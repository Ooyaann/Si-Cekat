import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'SI-CEKAT',
    template: '%s — SI-CEKAT',
  },
  description:
    'Sistem Informasi Cek Kelaikan Angkutan Transportasi — inspeksi keselamatan armada bus (ramp check) secara digital, transparan, dan real-time.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
