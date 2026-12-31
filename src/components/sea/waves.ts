import type { CSSProperties } from "react";

/** One full wave, in pixels. The `tide` animations slide by exactly this much, so the loop has no seam. */
export const wavelength = 160;

/** The outline of a swell: `waves` full waves along y = 0, filled down to `depth`. */
export function swell(waves: number, height: number, depth: number) {
  const half = wavelength / 2;
  const crests = `q${half / 2} ${-height} ${half} 0` + ` t${half} 0`.repeat(waves * 2 - 1);
  return `M0 0 ${crests} V${depth} H0 Z`;
}

/** Seconds a swell takes to slide one wavelength: the length of `animate-tide`. */
const tide = 14;

/**
 * Keeps something afloat on a swell that moves with `animate-tide`, so the water never drops out from under it.
 * `along` is how far it sits from the swell's left edge and `height` is the swell's, both as given to `swell`.
 * If it also sails one wavelength per tide against the waves (`animate-voyage`), it meets them twice as often.
 */
export function ride(along: number, height: number, sailing = false) {
  const period = sailing ? tide / 2 : tide;
  const phase = (((along % wavelength) + wavelength) % wavelength) / wavelength;
  return {
    "--ride": `${height / 2}px`,
    animationDuration: `${period}s`,
    animationDelay: `${(-phase * period).toFixed(3)}s`,
  } as CSSProperties;
}
