"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PiArrowRight, PiArrowUpRight } from "react-icons/pi";

import { useBooking } from "@/components/booking/booking-context";
import { BlurFade } from "@/components/motion/blur-fade";
import { asset, photoOf } from "@/lib/asset";
import type { Language } from "@/content/options";
import { clinicians, languages } from "@/lib/site";
import { cn } from "@/lib/utils";

const ALL = "All" as const;
const filters = [ALL, ...languages.filter((language) => language !== "English")];
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Every clinician, filterable by the languages they speak; each card opens that therapist's profile.
 * `eagerCount` loads the first cards right away where the grid sits above the fold.
 */
export function TherapistGrid({ eagerCount = 0 }: { eagerCount?: number }) {
  const [language, setLanguage] = useState<Language | typeof ALL>(ALL);
  const { openBooking } = useBooking();
  const shown = language === ALL ? clinicians : clinicians.filter((member) => member.languages.includes(language));

  return (
    <>
      <BlurFade inView offset={8} blur="4px" duration={0.6} delay={0.1}>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <p id="language-filter-label" className="shrink-0 text-sm font-semibold text-ink">
            Speaks
          </p>
          <div role="group" aria-labelledby="language-filter-label" className="flex flex-wrap gap-2">
            {filters.map((option) => {
              const count =
                option === ALL ? clinicians.length : clinicians.filter((m) => m.languages.includes(option)).length;
              const active = option === language;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLanguage(option)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300",
                    active
                      ? "border-ink bg-ink text-cream shadow-[0_8px_20px_-10px_rgba(41,75,82,0.6)]"
                      : "border-ink/12 bg-cream/80 text-ink/80 hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {option === ALL ? "Any language" : option}
                  <span className={cn("ml-1.5 tabular-nums", active ? "text-sand" : "text-ink-soft/80")}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </BlurFade>

      <p className="sr-only" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "therapist" : "therapists"}
        {language === ALL ? "" : ` who speak ${language}`}.
      </p>

      {/* Each card spans two shared rows, the text and the languages, so languages line up however long the text is. */}
      <motion.ul layout className="mt-10 -mb-8 grid grid-cols-2 gap-x-4 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((member, index) => (
            <motion.li
              key={member.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease }}
              className="row-span-2 grid grid-rows-subgrid pb-8"
            >
              <Link href={`/team/${member.slug}`} className="group row-span-2 grid grid-rows-subgrid rounded-[1.5rem]">
                <div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-cream">
                    <Image
                      src={photoOf(member.slug)}
                      alt={`${member.name}${member.credentials ? `, ${member.credentials}` : ""}`}
                      fill
                      loading={index < eagerCount ? "eager" : "lazy"}
                      sizes="(min-width: 1024px) 270px, (min-width: 768px) 30vw, 46vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <span className="absolute right-3 bottom-3 flex h-10 translate-y-2 items-center gap-1.5 rounded-full bg-cream px-4 text-sm font-medium text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      Profile <PiArrowRight className="size-4" aria-hidden />
                    </span>
                  </div>
                  <div className="mt-4 px-1">
                    <h3 className="font-serif text-[1.2rem] leading-snug text-ink">
                      {member.name}
                      {member.credentials && <span className="text-ink-soft">, {member.credentials}</span>}
                    </h3>
                    <p className="mt-0.5 text-[0.82rem] font-medium text-sand-deep">{member.role}</p>
                    {member.focus && <p className="mt-2 text-[0.9rem] leading-snug text-ink-soft">{member.focus}</p>}
                  </div>
                </div>
                <p className="flex flex-wrap content-start gap-1.5 px-1 pt-3">
                  {member.languages.map((spoken) => (
                    <span
                      key={spoken}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[0.72rem] font-medium",
                        spoken === language ? "bg-sand text-ink-deep" : "bg-white/80 text-ink/70",
                      )}
                    >
                      {spoken}
                    </span>
                  ))}
                </p>
              </Link>
            </motion.li>
          ))}
          <motion.li key="match" layout transition={{ duration: 0.45, ease }} className="row-span-2 pb-8">
            <button
              type="button"
              onClick={() => openBooking()}
              className="group relative flex h-full min-h-56 w-full flex-col overflow-hidden rounded-[1.5rem] bg-ink p-6 text-left text-cream transition-shadow duration-500 hover:shadow-[0_24px_50px_-24px_rgba(29,55,60,0.6)]"
            >
              <Image
                src={asset("/brand/logo-mark-light.svg")}
                alt=""
                width={240}
                height={222}
                unoptimized
                className="pointer-events-none absolute -right-12 -bottom-10 w-60 opacity-[0.08] transition-transform duration-700 group-hover:scale-105 group-hover:-rotate-3"
              />
              <span className="flex size-11 items-center justify-center rounded-full bg-white/10 text-sand transition-transform duration-500 group-hover:rotate-45">
                <PiArrowUpRight className="size-5" aria-hidden />
              </span>
              <span className="mt-auto pt-10 font-serif text-2xl leading-tight text-balance">
                We will help you find your fit
              </span>
              <span className="mt-3 text-[0.95rem] leading-relaxed text-cream/75">
                Tell us a little about yourself on a free call, and we will suggest the therapist who fits you best.
              </span>
            </button>
          </motion.li>
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
