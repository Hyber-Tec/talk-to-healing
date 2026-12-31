import type { ReactNode } from "react";

import { Boat, PaperBoat } from "@/components/sea/boat";
import { ride, swell } from "@/components/sea/waves";
import type { ServiceKey } from "@/lib/site";

/** The swell the boats sit in: where it starts, its resting level, and its height. */
const water = { left: -60, level: 94, height: 7 };

/** Something afloat at `x`. The water covers the lower part of its hull, and it rises and falls with that water. */
function Afloat({ x, scale = 1, children }: { x: number; scale?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${water.level - 2.5 * scale})`}>
      <g className="animate-ride" style={ride(x - water.left, water.height)}>
        <g transform={`scale(${scale})`}>{children}</g>
      </g>
    </g>
  );
}

/** Each service is the same calm water, with different company on it. `sun` is how far along the horizon the light sits, clear of the boats. */
const scenes: Record<ServiceKey, { sun: number; land?: ReactNode; afloat: ReactNode }> = {
  individual: {
    sun: 250,
    land: <path d="M0 80 Q40 58 92 70 T168 80 Z" />,
    afloat: (
      <Afloat x={150} scale={1.15}>
        <Boat />
      </Afloat>
    ),
  },
  couples: {
    sun: 84,
    land: <path d="M250 80 Q300 60 360 68 V80 Z" />,
    afloat: (
      <>
        <Afloat x={150}>
          <Boat />
        </Afloat>
        <Afloat x={207}>
          <Boat hull="var(--color-sand-deep)" />
        </Afloat>
      </>
    ),
  },
  family: {
    sun: 78,
    land: <path d="M206 80 Q262 52 312 66 T360 62 V80 Z" />,
    afloat: (
      <>
        <Afloat x={146} scale={1.2}>
          <Boat />
        </Afloat>
        <Afloat x={204} scale={0.85}>
          <Boat hull="var(--color-sand-deep)" />
        </Afloat>
        <Afloat x={245} scale={0.58}>
          <Boat />
        </Afloat>
      </>
    ),
  },
  teens: {
    sun: 262,
    land: <path d="M0 80 Q30 64 74 72 T130 80 Z" />,
    afloat: (
      <Afloat x={172} scale={1.2}>
        <PaperBoat />
      </Afloat>
    ),
  },
  groups: {
    sun: 42,
    afloat: (
      <>
        <Afloat x={94} scale={0.62}>
          <Boat />
        </Afloat>
        <Afloat x={137} scale={0.7}>
          <Boat hull="var(--color-sand-deep)" />
        </Afloat>
        <Afloat x={182} scale={0.9}>
          <Boat />
        </Afloat>
        <Afloat x={229} scale={0.7}>
          <Boat />
        </Afloat>
        <Afloat x={270} scale={0.6}>
          <Boat hull="var(--color-sand-deep)" />
        </Afloat>
      </>
    ),
  },
  immigration: {
    sun: 96,
    land: <path d="M150 80 Q196 66 240 72 T360 58 V80 Z" />,
    // A lighthouse on the shore, not a crossing: some of these clients made a hard one.
    afloat: (
      <>
        <path d="M204 98 Q222 68 262 70 T360 60 V120 H204 Z" fill="var(--color-sage-deep)" />
        <g className="animate-shimmer">
          <linearGradient id="lighthouse-beam">
            <stop offset="0" stopColor="#fffaf0" stopOpacity="0" />
            <stop offset="1" stopColor="#fffaf0" stopOpacity="0.85" />
          </linearGradient>
          <path d="M246 33 L110 12 V52 Z" fill="url(#lighthouse-beam)" />
        </g>
        <path d="M241 41 H251 L254 73 H238 Z" fill="var(--color-cream)" />
        <path d="M240 52 H252 L252.8 61 H239.2 Z" fill="var(--color-ink)" />
        <path d="M241.5 29 H250.5 V39 H241.5 Z" fill="var(--color-sand)" />
        <path d="M239 39 H253 V41.5 H239 Z M246 21 L252.5 29 H239.5 Z" fill="var(--color-ink)" />
        <path d="M282 56 H302 V70 H282 Z" fill="var(--color-cream)" />
        <path d="M279 57 L292 46 L305 57 Z" fill="var(--color-ink)" />
        <path d="M289 61 H295 V70 H289 Z" fill="var(--color-sand)" />
      </>
    ),
  },
};

/** The picture along the top of a service card. */
export function ServiceScene({ service }: { service: ServiceKey }) {
  const { sun, land, afloat } = scenes[service];
  return (
    <div
      aria-hidden
      className="aspect-[3/1] overflow-hidden bg-linear-to-b from-[#dbe6dd] via-[#f3e8d6] via-55% to-[#f0d9bb] to-70%"
    >
      <svg viewBox="0 0 360 120" className="block size-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`glow-${service}`}>
            <stop offset="0" stopColor="#fff6e4" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#fdeac8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fdeac8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={sun} cy="76" r="74" fill={`url(#glow-${service})`} />
        <circle cx={sun} cy="76" r="17" fill="#fffaf0" />
        <g fill="#b3c7b9">{land}</g>
        <g transform="translate(0 80)">
          <path className="animate-tide-slow" d={swell(4, 5, 60)} fill="#93b0aa" />
        </g>
        <g className="animate-shimmer" stroke="#fff3dc" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
          <path d={`M${sun - 15} 85.5 h30 M${sun - 9} 89.5 h18`} />
        </g>
        {afloat}
        <g transform={`translate(${water.left} ${water.level})`}>
          <path className="animate-tide" d={swell(4, water.height, 40)} fill="#5f8785" />
        </g>
        <g transform="translate(-20 108)">
          <path className="animate-tide-slow" d={swell(4, 6, 30)} fill="#3f6a6e" />
        </g>
      </svg>
    </div>
  );
}
