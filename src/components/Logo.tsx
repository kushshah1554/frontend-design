/** Stand-in mark: three knit stitches. Replace the path with the real logo. */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 62 24" className={className} fill="none" stroke="currentColor" strokeWidth="5" aria-hidden>
      <path d="M2 3 11 20 20 3M22 3 31 20 40 3M42 3 51 20 60 3" />
    </svg>
  );
}
