/** A small sailboat, drawn around its own waterline so it can be placed and rocked from (0, 0). */
export function Boat({ hull = "var(--color-ink)", lantern = false }: { hull?: string; lantern?: boolean }) {
  return (
    <>
      <path d="M0.8 -39 V-3" stroke={hull} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M2.6 -37 Q15.5 -22 15.5 -8 H2.6 Z" fill="var(--color-cream)" />
      <path d="M-1 -33 Q-11.5 -19 -13 -8 H-1 Z" fill="var(--color-sand)" />
      <path d="M-18 -4.5 H18.5 Q15 5.5 8.5 7 H-9 Q-15 5 -18 -4.5 Z" fill={hull} />
      {lantern && (
        <>
          <circle cx="-14" cy="-9" r="4.5" fill="var(--color-sand)" opacity="0.35" />
          <circle cx="-14" cy="-9" r="1.7" fill="var(--color-sand-soft)" />
        </>
      )}
    </>
  );
}

/** A folded paper boat, for the young. */
export function PaperBoat() {
  return (
    <>
      {/* The peak runs down behind the hull's folded edge, so no sky shows between them. */}
      <path d="M0 -31 L-16.5 -3 H0 Z" fill="var(--color-cream)" />
      <path d="M0 -31 L16.5 -3 H0 Z" fill="#e2cba6" />
      <path d="M-29 -13 L0 -7 V8 H-16 Z" fill="var(--color-cream)" />
      <path d="M29 -13 L0 -7 V8 H16 Z" fill="#e2cba6" />
      <path
        d="M-28.4 -12.7 L0 -6.8 L28.4 -12.7 M0 -6.8 V8"
        fill="none"
        stroke="var(--color-ink)"
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />
    </>
  );
}
