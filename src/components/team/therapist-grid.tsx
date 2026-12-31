"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PiArrowRight, PiArrowUpRight } from "react-icons/pi";

import { useBooking } from "@/components/booking/booking-context";
import { Portrait } from "@/components/team/portrait";
import { asset } from "@/lib/asset";
import type { Language } from "@/content/options";
import { clinicians, languages } from "@/lib/site";
import { cn } from "@/lib/utils";

const ALL = "All" as const;
const filters = [ALL, ...languages.filter((language) => language !== "English")];
const ease = [0.22, 1, 0.36, 1] as const;
const previewCount = 4;

/** Cards per row at each breakpoint of the grid below. */
const columns = { base: 2, sm: 3, md: 4, lg: 5 } as const;
/** How many places the last row leaves open; the closing card takes them, or steps aside when there are none. */
const open = (people: number, perRow: number) => (perRow - (people % perRow)) % perRow;

/**
 * Every clinician, filterable by the languages they speak; each card opens that therapist's profile.
 * `eagerCount` loads the first cards right away where the grid sits above the fold.
 * `preview` shows phones the first few people and a button for the rest, so the page after them stays in reach.
 */
export function TherapistGrid({ eagerCount = 0, preview = false }: { eagerCount?: number; preview?: boolean }) {
  const [expanded, setExpanded] = useState(!preview);
  const [language, setLanguage] = useState<Language | typeof ALL>(ALL);
  const { openBooking } = useBooking();
  const shown = language === ALL ? clinicians : clinicians.filter((member) => member.languages.includes(language));
  const collapsed = !expanded && shown.length > previewCount;

  return (
    <>
      <div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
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
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "therapist" : "therapists"}
        {language === ALL ? "" : ` who speak ${language}`}.
      </p>

      {/* Each card spans two shared rows, the text and the languages, so languages line up however long the text is. */}
      <motion.ul
        layout
        className="mt-8 -mb-10 grid grid-cols-2 gap-x-4 sm:grid-cols-3 md:grid-cols-4 lg:-mb-12 lg:grid-cols-5"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((member, index) => (
            <motion.li
              key={member.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease }}
              className={cn(
                "row-span-2 grid grid-rows-subgrid pb-10 lg:pb-12",
                collapsed && index >= previewCount && "max-sm:hidden",
              )}
            >
              <Link href={`/team/${member.slug}`} className="group row-span-2 grid grid-rows-subgrid rounded-[1.5rem]">
                <div>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-cream">
                    <Portrait
                      slug={member.slug}
                      alt={`${member.name}${member.credentials ? `, ${member.credentials}` : ""}`}
                      eager={index < eagerCount}
                      sizes="(min-width: 1024px) 13rem, (min-width: 768px) 11rem, (min-width: 640px) 30vw, 46vw"
                      className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <span className="absolute right-3 bottom-3 flex h-10 translate-y-2 items-center gap-1.5 rounded-full bg-cream px-4 text-sm font-medium text-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      Profile <PiArrowRight className="size-4" aria-hidden />
                    </span>
                  </div>
                  <div className="mt-4 px-1">
                    <h3 className="font-serif text-[1.1rem] leading-snug text-ink">
                      {member.name}
                      {member.credentials && <span className="text-ink-soft">, {member.credentials}</span>}
                    </h3>
                    <p className="mt-0.5 text-[0.82rem] font-medium text-sand-deep">{member.role}</p>
                    {member.focus && <p className="mt-1.5 text-[0.86rem] leading-snug text-ink-soft">{member.focus}</p>}
                  </div>
                </div>
                <p className="mx-1 mt-3 border-t border-ink/12 pt-2.5 text-[0.84rem] leading-snug font-medium text-ink/85">
                  <span className="sr-only">Speaks </span>
                  {member.languages.map((spoken, position) => (
                    <span key={spoken}>
                      {position > 0 && ", "}
                      <span className={cn(spoken === language && "font-semibold text-sand-deep")}>{spoken}</span>
                    </span>
                  ))}
                </p>
              </Link>
            </motion.li>
          ))}
          <motion.li
            key="match"
            layout
            transition={{ duration: 0.45, ease }}
            style={
              {
                "--base": open(shown.length, columns.base),
                "--sm": open(shown.length, columns.sm),
                "--md": open(shown.length, columns.md),
                "--lg": open(shown.length, columns.lg),
              } as React.CSSProperties
            }
            className={cn(
              "[grid-column:span_var(--base)] row-span-2 pb-10 sm:[grid-column:span_var(--sm)] md:[grid-column:span_var(--md)] lg:[grid-column:span_var(--lg)] lg:pb-12",
              (collapsed || open(shown.length, columns.base) === 0) && "max-sm:hidden",
              open(shown.length, columns.sm) === 0 && "sm:max-md:hidden",
              open(shown.length, columns.md) === 0 && "md:max-lg:hidden",
              open(shown.length, columns.lg) === 0 && "lg:hidden",
            )}
          >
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
      {collapsed && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-8 h-12 w-full rounded-full border border-ink/20 bg-white/60 text-base font-medium text-ink sm:hidden"
        >
          Show all {shown.length} therapists
        </button>
      )}
    </>
  );
}
