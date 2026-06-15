type Props = {
  size?: number;
  showText?: boolean;
  className?: string;
};

export default function CinelogLogo({ size = 40, showText = true, className = '' }: Props) {
  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="darkLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
          <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
        </defs>
        <rect x="8" y="16" width="48" height="32" rx="8" fill="url(#darkLogoGrad)" stroke="#334155" strokeWidth="2" />
        <path d="M12 16L20 8H44L52 16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
        <path d="M12 16H52L44 8H20L12 16Z" fill="#1e293b" />
        <rect x="14" y="20" width="34" height="8" rx="3" fill="#0f172a" />
        <rect x="18" y="22" width="6" height="4" rx="1.5" fill="#64748b" />
        <rect x="28" y="22" width="6" height="4" rx="1.5" fill="#64748b" />
        <rect x="38" y="22" width="6" height="4" rx="1.5" fill="#64748b" />
        <path d="M18 30H46C47.1 30 48 30.9 48 32V36C48 37.1 47.1 38 46 38H18C16.9 38 16 37.1 16 36V32C16 30.9 16.9 30 18 30Z" fill="#111827" />
        <path d="M24 34L30 30L36 34L30 38L24 34Z" fill="url(#accentGrad)" />
        <circle cx="22" cy="34" r="1.5" fill="#94a3b8" />
        <circle cx="42" cy="34" r="1.5" fill="#94a3b8" />
        <circle cx="22" cy="38" r="1.5" fill="#94a3b8" />
        <circle cx="42" cy="38" r="1.5" fill="#94a3b8" />
      </svg>
      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span
            style={{
              fontSize: size * 0.6,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#e2e8f0',
            }}
          >
            CineLog
          </span>
          <span
            style={{
              fontSize: size * 0.22,
              fontWeight: 500,
              color: 'var(--text-muted)',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              marginTop: 2,
            }}
          >
            Your Movie Universe
          </span>
        </div>
      )}
    </div>
  );
}
