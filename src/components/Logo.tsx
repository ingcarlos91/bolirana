/** Bolirana Ibarra mark: a frog with its mouth open and the ball on its way in. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Bolirana Ibarra">
      <defs>
        <linearGradient id="frog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fd684" />
          <stop offset="1" stopColor="#1f7a3a" />
        </linearGradient>
        <radialGradient id="ball" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.45" stopColor="#f5b82e" />
          <stop offset="1" stopColor="#b9770a" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="#0f1a12" />
      {/* eyes */}
      <circle cx="20" cy="24" r="9.5" fill="url(#frog)" />
      <circle cx="44" cy="24" r="9.5" fill="url(#frog)" />
      {/* head */}
      <path d="M8 38c0-10 10.5-16 24-16s24 6 24 16-10.5 17-24 17S8 48 8 38Z" fill="url(#frog)" />
      <circle cx="20" cy="23" r="4.6" fill="#fff" />
      <circle cx="44" cy="23" r="4.6" fill="#fff" />
      <circle cx="21" cy="23.5" r="2.2" fill="#0f1a12" />
      <circle cx="45" cy="23.5" r="2.2" fill="#0f1a12" />
      {/* open mouth */}
      <ellipse cx="32" cy="41" rx="14" ry="8.5" fill="#0f1a12" />
      {/* the ball going in */}
      <circle cx="32" cy="40" r="5.6" fill="url(#ball)" />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="wordmark">
        <span className="wordmark-main">Bolirana</span>
        <span className="wordmark-sub">Ibarra</span>
      </span>
    </span>
  )
}
