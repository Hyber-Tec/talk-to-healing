import type { CSSProperties } from "react";
import Image from "next/image";

import { Boat } from "@/components/sea/boat";
import { ride, swell } from "@/components/sea/waves";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/utils";

/** Fixed, so the server and the browser draw the same sky. Percentages of the sky's width and height. */
const stars = [
  [6, 9, 2],
  [17, 5, 1.5],
  [31, 8, 2],
  [46, 4, 1.5],
  [58, 9, 2],
  [66, 24, 1.5],
  [71, 7, 2],
  [77, 46, 1.5],
  [84, 6, 1.5],
  [92, 12, 2],
  [96, 34, 1.5],
  [63, 52, 1.5],
  [95, 58, 2],
  [70, 66, 1.5],
] as const;

/** Where the moon hangs; the water repeats it so the light falls in line below. */
const moonColumn = "right-5 w-32 sm:right-10 sm:w-36 lg:right-14 lg:w-60";

/** A dusk sky with the practice's own mark where the moon would be. Fills its positioned parent. */
export function DuskSky() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-linear-to-b from-ink-deep via-ink via-55% to-[#4b7072]"
    >
      {stars.map(([left, top, size], index) => (
        <span
          key={left}
          className="absolute hidden animate-shimmer rounded-full bg-sand-soft sm:block"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${-index * 0.9}s` }}
        />
      ))}
      <div className={cn("absolute bottom-10 sm:bottom-8 lg:bottom-32", moonColumn)}>
        <div className="absolute -inset-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(219,188,144,0.34),rgba(219,188,144,0.1)_55%,transparent)]" />
        <Image
          src={asset("/brand/logo-mark-light.svg")}
          alt=""
          width={240}
          height={222}
          unoptimized
          className="relative h-auto w-full"
        />
      </div>
    </div>
  );
}

/** The swell the boat sails through, in pixels so it matches the boat's crossing at every text size. */
const water = { left: -56, height: 9 };

const glints = [110, 84, 96, 58, 34];

/** The sea under it, with one lit boat crossing. Fills its positioned parent and laps a little above it. */
export function DuskWater() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <Swell className="-top-7 text-[#3f686d]" motion="animate-tide-slow" height={9} />
      {/* The fewest whole waves that carry it from off one edge to off the other at each width. */}
      <div className="absolute top-0 -left-[80px] animate-voyage [--waves:3] min-[25.25rem]:[--waves:4] min-[34rem]:[--waves:5] sm:[--waves:6] min-[45rem]:[--waves:6] md:[--waves:7] min-[55rem]:[--waves:7] lg:[--waves:8] min-[65rem]:[--waves:8] min-[112.5rem]:[--waves:9] min-[143.75rem]:[--waves:11]">
        <div className="origin-top-left animate-ride" style={ride(-80 - water.left, water.height, true)}>
          {/* The boat's own (0, 0), just under its deck, sits on this corner. */}
          <svg
            viewBox="-24 -44 48 54"
            className="w-[64px] -translate-x-1/2 -translate-y-[81.5%] -scale-x-100 sm:w-[80px]"
          >
            <Boat hull="#142a2e" lantern />
          </svg>
        </div>
      </div>
      <Swell
        className="top-[-8px] text-[#325a60]"
        style={{ marginLeft: water.left }}
        motion="animate-tide"
        height={water.height}
      />
      <Swell className="top-4 -ml-28 text-[#274950]" motion="animate-tide-slow" height={10} />
      <div className={cn("absolute top-0 flex flex-col items-center gap-2.5", moonColumn)}>
        {glints.map((width, index) => (
          <span
            key={width}
            className="h-[3px] animate-shimmer rounded-full bg-linear-to-r from-transparent via-sand/60 to-transparent"
            style={{ width: `${width}%`, animationDelay: `${-index * 1.3}s` }}
          />
        ))}
      </div>
    </div>
  );
}

/** One layer of water: a moving crest with solid color beneath. Its text color is the water's color. */
function Swell({
  className,
  style,
  motion,
  height,
}: {
  className: string;
  style?: CSSProperties;
  motion: string;
  height: number;
}) {
  return (
    <div className={cn("absolute right-0 bottom-0 left-0", className)} style={style}>
      <svg width={2400} height={24} viewBox="0 -12 2400 24" className={cn("absolute top-0 left-0 max-w-none", motion)}>
        <path d={swell(15, height, 12)} fill="currentColor" />
      </svg>
      <div className="absolute inset-x-0 top-[23px] bottom-0 bg-current" />
    </div>
  );
}
