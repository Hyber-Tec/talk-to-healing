import { logoPen } from "@/components/brand/logo-pen";
import { asset } from "@/lib/asset";

/** Seconds: a breath before the pen starts, and the time it takes (the length of `animate-draw`). */
const start = 0.4;
const drawing = 4.5;

/**
 * The practice's mark, drawn in one line as the page opens; then its leaves fill with color.
 * It is the logo file itself, uncovered along the pen's path, so it always ends as the exact logo.
 * With reduced motion it is simply there. Decorative, and used once per page (its mask has a fixed id).
 */
export function DrawnMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1628 1508" className={className}>
      <mask id="drawn-mark" maskUnits="userSpaceOnUse" x="0" y="0" width="1628" height="1508">
        <g fill="none" stroke="#fff" strokeWidth="44" strokeLinejoin="round" strokeDasharray="1">
          <path
            d={logoPen.line}
            pathLength={1}
            className="animate-draw motion-reduce:animate-none"
            style={{ animationDelay: `${start}s` }}
          />
          {logoPen.leaves.map(({ at, path }) => (
            <path
              key={path}
              d={path}
              pathLength={1}
              className="animate-draw motion-reduce:animate-none"
              style={{ animationDelay: `${start + at * drawing}s`, animationDuration: "0.9s" }}
            />
          ))}
        </g>
        <rect
          width="1628"
          height="1508"
          fill="#fff"
          className="animate-bloom motion-reduce:animate-none"
          style={{ animationDelay: `${start + drawing}s` }}
        />
      </mask>
      <image href={asset("/brand/logo-mark.svg")} width="1628" height="1508" mask="url(#drawn-mark)" />
    </svg>
  );
}
