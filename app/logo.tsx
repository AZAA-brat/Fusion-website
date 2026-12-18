// fusion mark: a neutral circle and an accent circle; their overlap is the "fusion".
export default function Logo({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="12" cy="16" r="9" fill="var(--muted)" opacity="0.35" />
      <circle cx="20" cy="16" r="9" fill="var(--accent)" opacity="0.45" />
      <path d="M16 7.94A9 9 0 0 1 16 24.06A9 9 0 0 1 16 7.94Z" fill="var(--accent)" />
    </svg>
  );
}
