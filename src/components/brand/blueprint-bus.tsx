/**
 * Ilustrasi teknis bergaya blueprint: bus tampak samping dengan garis ukur —
 * karakter "pemeriksaan teknis kendaraan" untuk panel brand halaman login.
 */
export function BlueprintBus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 280" className={className} fill="none" aria-hidden>
      <g stroke="#92bede" strokeWidth="1.5" opacity="0.55">
        {/* Badan bus */}
        <rect x="42" y="82" width="360" height="118" rx="16" />
        {/* Garis bodi bawah jendela */}
        <path d="M42 146 H402" opacity="0.7" />
        {/* Jendela */}
        <rect x="64" y="98" width="52" height="36" rx="5" />
        <rect x="130" y="98" width="52" height="36" rx="5" />
        <rect x="196" y="98" width="52" height="36" rx="5" />
        <rect x="262" y="98" width="52" height="36" rx="5" />
        {/* Kaca depan (kanan = depan) */}
        <path d="M330 98 h44 a14 14 0 0 1 14 14 v22 h-58 z" />
        {/* Pintu */}
        <rect x="330" y="146" width="34" height="54" rx="3" />
        <path d="M347 146 V200" opacity="0.6" />
        {/* Lampu depan */}
        <circle cx="396" cy="176" r="4" />
        {/* Roda */}
        <circle cx="122" cy="202" r="26" />
        <circle cx="122" cy="202" r="11" />
        <circle cx="322" cy="202" r="26" />
        <circle cx="322" cy="202" r="11" />
      </g>

      {/* Garis bantu & ukur (lebih redup, putus-putus) */}
      <g stroke="#92bede" strokeWidth="1" opacity="0.3" strokeDasharray="5 5">
        <path d="M20 232 H460" />
        <path d="M42 82 V56" />
        <path d="M402 82 V56" />
        <path d="M402 82 H434" />
        <path d="M402 228 H434" />
      </g>
      <g stroke="#92bede" strokeWidth="1" opacity="0.45">
        {/* Ukur horizontal */}
        <path d="M42 60 H402" />
        <path d="M42 56 v8 M402 56 v8" />
        {/* Ukur vertikal */}
        <path d="M430 82 V228" />
        <path d="M426 82 h8 M426 228 h8" />
      </g>
      <text x="222" y="52" fill="#92bede" opacity="0.55" fontSize="10" textAnchor="middle" fontFamily="monospace">
        12.000
      </text>
      <text x="443" y="158" fill="#92bede" opacity="0.55" fontSize="10" fontFamily="monospace" writingMode="tb">
        3.400
      </text>

      {/* Stempel centang kelaikan */}
      <g opacity="0.9">
        <circle cx="230" cy="173" r="17" stroke="#4ade80" strokeWidth="2" />
        <path
          d="M222.5 173.5 l5 5 l10.5 -11"
          stroke="#4ade80"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
