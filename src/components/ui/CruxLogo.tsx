export function CruxLogo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      className={className}
    >
      <circle cx="32" cy="32" r="28" stroke="#00D9D9" strokeWidth="1" opacity="0.18" />
      <line x1="6" y1="26" x2="58" y2="26" stroke="#00D9D9" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="38" y1="6" x2="38" y2="58" stroke="#00D9D9" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="38" cy="26" r="3.5" fill="#00D9D9" />
      <circle cx="38" cy="26" r="6" stroke="#00D9D9" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}
