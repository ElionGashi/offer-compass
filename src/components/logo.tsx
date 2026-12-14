export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2" />
      <path d="M16 6 L19.5 16 L16 26 L12.5 16 Z" fill="var(--gold)" />
      <path d="M16 6 L19.5 16 L12.5 16 Z" fill="var(--accent)" />
    </svg>
  );
}
