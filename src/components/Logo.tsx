/** The ∞ mark in a box of 120 x 48, for a line 9 wide. The header, the intro and the 3D sock all draw this path. */
export const LOGO = "M60 24 C72 8 82 7 92 7 A17 17 0 0 1 92 41 C82 41 72 40 60 24 C48 8 38 7 28 7 A17 17 0 0 0 28 41 C38 41 48 40 60 24 Z";

export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="6 2 108 44" className={className} fill="none" stroke="currentColor" strokeWidth="9" aria-hidden>
      <path d={LOGO} />
    </svg>
  );
}
