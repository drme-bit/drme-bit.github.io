interface BurnIconProps {
  size?: number;
  className?: string;
}

/** Monochrome architectural starburst mark for the AI assistant (Claude-inspired). */
export function BurnIcon({ size = 16, className = '' }: BurnIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      {/* Primary axes */}
      <path d="M12 3v6.2M12 14.8V21M3 12h6.2M14.8 12H21" />
      {/* Secondary diagonals */}
      <path d="M5.6 5.6l4.4 4.4M14 14l4.4 4.4M18.4 5.6L14 10M10 14l-4.4 4.4" />
      {/* Center core */}
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
