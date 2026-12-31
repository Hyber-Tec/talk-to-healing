import type { CSSProperties } from "react";
import Image from "next/image";

import { Boat } from "@/components/sea/boat";
import { ride, swell } from "@/components/sea/waves";
import { asset } from "@/lib/asset";
import { cn } from "@/lib/utils";

/**
 * Scattered once at random, then fixed so the server and the browser draw the same sky: a few up high, fewer near the water,
 * and none on the words or the moon at any width in each range. Each is across in percent, down in percent
 * (on phones, pixels up from the water), size in pixels, and seconds per blink, all uneven so they never fall into step.
 */
const skies: { className: string; fromWater?: boolean; stars: [number, number, number, number][] }[] = [
  {
    className: "hidden lg:block",
    stars: [
      [77.6, 23.8, 1.8, 5.1],
      [48, 54.5, 1.8, 5.8],
      [76.2, 5.8, 1.8, 5.3],
      [71.9, 77.5, 1.8, 6],
      [84.5, 16.6, 3.2, 5.9],
      [15.2, 5.7, 1.8, 5.3],
      [28.8, 79.6, 1.8, 3.3],
      [70.8, 21.4, 1.8, 5.2],
      [96.2, 5.1, 1.8, 6.1],
      [95.6, 45.4, 3.2, 3.3],
      [89.5, 20.6, 2.4, 3.6],
      [65.9, 39.9, 3.2, 5.5],
      [72.5, 16.8, 1.8, 3.4],
      [58.7, 83.5, 1.8, 3.7],
      [66.6, 57.6, 2.4, 4.1],
      [64.7, 71.7, 1.8, 6],
      [7.5, 3.7, 2.4, 3.7],
      [55.7, 65.8, 2.4, 3.5],
    ],
  },
  {
    className: "hidden sm:block lg:hidden",
    stars: [
      [90.7, 51.6, 1.8, 3.3],
      [93.5, 16.6, 3.2, 6.3],
      [45.7, 5.6, 2.4, 3.7],
      [23.1, 76.1, 2.4, 4.2],
      [89.5, 64.1, 3.2, 6.4],
      [3.5, 79.7, 2.4, 3.6],
      [47.2, 86.4, 1.8, 5.1],
      [6.2, 3, 3.2, 4.8],
      [61.6, 76.6, 2.4, 4.7],
      [19.8, 3.1, 3.2, 5.2],
      [61.3, 54.7, 2.4, 6.2],
      [69.6, 55.6, 1.8, 4.7],
    ],
  },
  {
    className: "sm:hidden",
    fromWater: true,
    stars: [
      [25.8, 57.4, 1.8, 6.1],
      [6.3, 131.3, 2.4, 3.3],
      [28.7, 85.7, 3.2, 6.7],
      [19, 96.9, 2.4, 6.7],
      [40.6, 93, 2.4, 5],
      [34.5, 150.2, 2.4, 4.9],
      [14.9, 76.2, 2.4, 5.7],
    ],
  },
];

function Star({
  size,
  blink,
  index,
  className,
  style,
}: {
  size: number;
  blink: number;
  index: number;
  className?: string;
  style: CSSProperties;
}) {
  return (
    <span
      className={cn(
        "absolute animate-twinkle rounded-full bg-[#fdf3df] shadow-[0_0_6px_1px_rgba(253,243,223,0.45)]",
        className,
      )}
      style={{
        width: size,
        height: size,
        animationDuration: `${blink}s`,
        animationDelay: `${(-index * 1.37).toFixed(2)}s`,
        ...style,
      }}
    />
  );
}

/** Where the moon hangs; the water repeats its column so the light falls in line below. */
const moon = "bottom-10 sm:bottom-8 lg:bottom-32";
const moonColumn = "right-5 w-32 sm:right-10 sm:w-28 md:w-36 lg:right-14 lg:w-60";

/** A dusk sky with the practice's own mark where the moon would be. Fills its positioned parent. */
export function DuskSky() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-linear-to-b from-ink-deep via-ink via-55% to-[#4b7072]"
    >
      <div className={cn("absolute aspect-[1628/1508]", moon, moonColumn)}>
        <div className="absolute -inset-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(219,188,144,0.34),rgba(219,188,144,0.2)_30%,rgba(219,188,144,0.08)_60%,rgba(219,188,144,0.02)_82%,transparent)]" />
      </div>
      <div className="absolute inset-0 bg-grain-light" />
      {skies.map(({ className, fromWater, stars }) =>
        stars.map(([left, height, size, blink], index) => (
          <Star
            key={`${left} ${height}`}
            className={className}
            style={{ left: `${left}%`, ...(fromWater ? { bottom: height } : { top: `${height}%` }) }}
            {...{ size, blink, index }}
          />
        )),
      )}
      <div className={cn("absolute", moon, moonColumn)}>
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

/** The sea under it, with one boat crossing. Fills its positioned parent and laps a little above it. */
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
            <Boat hull="#142a2e" />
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
