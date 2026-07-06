/**
 * Logomark SI-CEKAT: bus tampak depan dengan tanda centang di kaca depan —
 * "armada yang sudah diperiksa". Digambar kustom, bukan ikon library.
 *
 * `dark` = varian untuk latar gelap (sidebar/header navy).
 */
export function LogoMark({ className, dark = false }: { className?: string; dark?: boolean }) {
  const warna = dark
    ? {
        badan: '#ffffff',
        kaca: '#203c56',
        centang: '#4ade80',
        lampu: '#f5b62e',
        grille: '#c0d9ec',
        roda: '#92bede',
      }
    : {
        badan: '#203c56',
        kaca: '#e2edf6',
        centang: '#16a34a',
        lampu: '#f5b62e',
        grille: '#35597c',
        roda: '#152740',
      };

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" role="img">
      {/* Roda */}
      <rect x="10.5" y="37.5" width="8" height="7" rx="2.8" fill={warna.roda} />
      <rect x="29.5" y="37.5" width="8" height="7" rx="2.8" fill={warna.roda} />
      {/* Badan bus */}
      <rect x="6" y="4" width="36" height="36" rx="10" fill={warna.badan} />
      {/* Kaca depan */}
      <rect x="11" y="10" width="26" height="14" rx="4" fill={warna.kaca} />
      {/* Centang kelaikan */}
      <path
        d="M17.8 17 L22 21 L30.2 12.8"
        fill="none"
        stroke={warna.centang}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Grille */}
      <rect x="20" y="29.6" width="8" height="3" rx="1.5" fill={warna.grille} />
      {/* Lampu */}
      <circle cx="13.6" cy="31.1" r="2.7" fill={warna.lampu} />
      <circle cx="34.4" cy="31.1" r="2.7" fill={warna.lampu} />
    </svg>
  );
}

/** Logo + nama aplikasi, dipakai di sidebar, header supir, dan halaman login. */
export function LogoLockup({
  dark = false,
  subtitle = 'Cek Kelaikan Angkutan',
  className,
}: {
  dark?: boolean;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2.5 ${className ?? ''}`}>
      <LogoMark className="size-9 shrink-0" dark={dark} />
      <div className="min-w-0">
        <p className={`text-sm font-bold leading-tight tracking-wide ${dark ? 'text-white' : 'text-slate-900'}`}>
          SI-CEKAT
        </p>
        <p className={`truncate text-[10px] leading-tight ${dark ? 'text-primary-300' : 'text-slate-500'}`}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
