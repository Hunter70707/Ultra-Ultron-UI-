export function UltronLogo({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ultronAGrad" x1="8" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ultron-highlight, #A5E8FF)" />
          <stop offset="45%" stopColor="var(--ultron-accent, #00D9FF)" />
          <stop offset="100%" stopColor="var(--ultron-primary, #087BFF)" />
        </linearGradient>
        <linearGradient id="ultronADark" x1="32" y1="12" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ultron-secondary, #1C5FFF)" />
          <stop offset="100%" stopColor="#082D7A" />
        </linearGradient>
      </defs>
      {/* Left wing prism */}
      <path d="M32 6L7 54H20L32 29V6Z" fill="url(#ultronAGrad)" />
      {/* Right wing prism */}
      <path d="M32 6L57 54H44L32 29V6Z" fill="url(#ultronADark)" />
      {/* Glowing inner apex notch */}
      <path d="M32 22L23 41H41L32 22Z" fill="var(--ultron-accent, #00D9FF)" fillOpacity="0.28" />
      <path d="M32 30L25 46L32 42L39 46L32 30Z" fill="var(--ultron-highlight, #A5E8FF)" />
      {/* Outer hairline highlight */}
      <path d="M32 6L7 54H20L32 29L44 54H57L32 6Z" stroke="var(--ultron-accent, #00D9FF)" strokeWidth="1.2" strokeOpacity="0.7" />
    </svg>
  );
}
