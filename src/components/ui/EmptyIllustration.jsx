/**
 * EmptyIllustration — minimal geometric inline SVG line art using ONLY plum + mint.
 * Zero gradients, zero glow blobs.
 */
export default function EmptyIllustration({ type = 'listings', className = 'w-28 h-24' }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`mx-auto ${className}`}
    >
      {type === 'listings' && (
        <>
          <rect x="20" y="18" width="80" height="62" rx="8" fill="rgb(var(--cream))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <line x1="20" y1="42" x2="100" y2="42" stroke="rgb(var(--plum))" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="60" cy="14" r="5" fill="rgb(var(--plum))" stroke="rgb(var(--cream))" strokeWidth="2" />
          <rect x="34" y="52" width="32" height="8" rx="4" fill="rgb(var(--mint))" stroke="rgb(var(--plum))" strokeWidth="1.5" />
          <line x1="34" y1="68" x2="86" y2="68" stroke="rgb(var(--plum))" strokeWidth="1.75" strokeLinecap="round" strokeOpacity="0.45" />
        </>
      )}
      {type === 'chats' && (
        <>
          <rect x="16" y="18" width="58" height="36" rx="8" fill="rgb(var(--mint))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <path d="M26 54 L22 66 L36 54" fill="rgb(var(--mint))" stroke="rgb(var(--plum))" strokeWidth="2" strokeLinejoin="round" />
          <rect x="46" y="42" width="58" height="34" rx="8" fill="rgb(var(--cream))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <line x1="58" y1="56" x2="90" y2="56" stroke="rgb(var(--plum))" strokeWidth="2" strokeLinecap="round" />
          <line x1="58" y1="65" x2="78" y2="65" stroke="rgb(var(--plum))" strokeWidth="1.75" strokeLinecap="round" strokeOpacity="0.5" />
        </>
      )}
      {type === 'wishlist' && (
        <>
          <rect x="24" y="14" width="72" height="70" rx="8" fill="rgb(var(--cream))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <path
            d="M60 66 C60 66 38 52 38 38 C38 31 44 26 50 26 C55 26 58 29 60 32 C62 29 65 26 70 26 C76 26 82 31 82 38 C82 52 60 66 60 66 Z"
            fill="rgb(var(--mint))"
            stroke="rgb(var(--plum))"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}
      {type === 'notifications' && (
        <>
          <path
            d="M60 18 C46 18 38 28 38 42 L34 62 L86 62 L82 42 C82 28 74 18 60 18 Z"
            fill="rgb(var(--mint))"
            stroke="rgb(var(--plum))"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="70" r="6" fill="rgb(var(--plum))" />
          <line x1="26" y1="62" x2="94" y2="62" stroke="rgb(var(--plum))" strokeWidth="2" strokeLinecap="round" />
          <circle cx="82" cy="24" r="5" fill="rgb(var(--plum))" stroke="rgb(var(--cream))" strokeWidth="2" />
        </>
      )}
      {type === 'events' && (
        <>
          <rect x="20" y="22" width="80" height="58" rx="8" fill="rgb(var(--cream))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <rect x="20" y="22" width="80" height="18" rx="8" fill="rgb(var(--mint))" stroke="rgb(var(--plum))" strokeWidth="2" />
          <line x1="40" y1="14" x2="40" y2="28" stroke="rgb(var(--plum))" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="80" y1="14" x2="80" y2="28" stroke="rgb(var(--plum))" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="34" y="52" width="12" height="12" rx="3" stroke="rgb(var(--plum))" strokeWidth="1.75" />
          <rect x="54" y="52" width="12" height="12" rx="3" fill="rgb(var(--mint))" stroke="rgb(var(--plum))" strokeWidth="1.75" />
          <rect x="74" y="52" width="12" height="12" rx="3" stroke="rgb(var(--plum))" strokeWidth="1.75" />
        </>
      )}
    </svg>
  );
}
