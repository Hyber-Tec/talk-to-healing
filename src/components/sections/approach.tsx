import type { IconType } from "react-icons";
import { PiFlowerLotus, PiGlobe, PiHandHeart, PiQuotes, PiRainbow, PiSunHorizon } from "react-icons/pi";

import { SectionHeading } from "@/components/sections/section-heading";
import { Portrait } from "@/components/team/portrait";
import { greetings } from "@/content/options";
import { focusAreas, founder, languages, type FocusKey } from "@/lib/site";

const icons: Record<FocusKey, IconType> = {
  lgbtq: PiRainbow,
  culture: PiGlobe,
  trauma: PiHandHeart,
  youth: PiSunHorizon,
  faith: PiFlowerLotus,
};

/** Modalities named in the clinicians' bios and the practice's directory listing. */
const modalities = [
  "CBT",
  "DBT",
  "ACT",
  "EMDR",
  "IFS",
  "Emotionally focused",
  "Narrative therapy",
  "Play therapy",
  "Art therapy",
  "Mindfulness",
  "Family systems",
];

export function Approach() {
  return (
    <section
      id="approach"
      aria-labelledby="approach-title"
      className="relative overflow-hidden section-blend py-12 [--tint:var(--color-linen)] sm:py-16 lg:py-18"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[0.75fr_1.25fr] md:items-center lg:gap-16">
          {founder && (
            <div className="arch-container relative mx-auto w-full max-w-[17rem] md:max-w-none">
              <div className="absolute inset-0 translate-x-3 translate-y-3 arch bg-sand/70" aria-hidden />
              <div className="relative overflow-hidden arch bg-linen ring-1 ring-ink/5">
                <Portrait
                  slug={founder.slug}
                  alt={`${founder.name}, ${founder.role}`}
                  sizes="(min-width: 1024px) 24rem, (min-width: 768px) 16rem, 17rem"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>
          )}
          <div>
            <SectionHeading
              id="approach-title"
              eyebrow="Our approach"
              title={
                <>
                  Care that sees <span className="text-sand-bright italic">all of you</span>
                </>
              }
              description="Your culture, your family, your faith, and your identity are not side notes. They are part of how healing happens."
            />
            {founder && (
              <figure className="mt-7">
                <PiQuotes className="size-8 text-sand" aria-hidden />
                <blockquote className="mt-2 font-serif text-[1.3rem] leading-[1.4] text-pretty text-ink sm:text-[1.5rem]">
                  My goal is not to &lsquo;fix&rsquo; your problems but to help you overcome life&rsquo;s hardships
                  without a significant crisis. I try my sincere best to be a safe place for you to share your life
                  stories and support your journey.
                </blockquote>
                <figcaption className="mt-4">
                  <span className="font-serif text-lg text-ink">
                    {founder.name}
                    {founder.credentials && `, ${founder.credentials}`}
                  </span>
                  <span className="block text-sm text-ink-soft">{founder.role} · Columbia University MSW</span>
                </figcaption>
              </figure>
            )}
          </div>
        </div>

        <div className="mt-12 rounded-[1.75rem] bg-ink p-5 text-cream sm:p-7">
          <h3 className="font-serif text-2xl">
            Therapy in <span className="text-sand italic">{languages.length} languages</span>
          </h3>
          <ul className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-4">
            {languages.map((language) => {
              const { hello, native, code } = greetings[language];
              return (
                <li key={language} className="rounded-2xl bg-white/8 px-4 py-3.5">
                  <span lang={code} className="block font-serif text-[1.35rem] leading-snug sm:text-2xl">
                    {hello}
                  </span>
                  <span className="mt-0.5 block text-[0.82rem] text-cream/80">
                    {language}
                    {native !== language && (
                      <>
                        {" · "}
                        <span lang={code}>{native}</span>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <h3 className="font-serif text-[1.75rem] leading-tight text-balance text-ink sm:text-3xl">
              Wherever you are coming from, <span className="text-sand-bright italic">you belong here.</span>
            </h3>
            {/* Even columns of plain text: labels this different in length look ragged or stretched as pills. */}
            <ul
              className="mt-5 columns-2 gap-x-3 sm:columns-3 sm:gap-x-6 lg:columns-2"
              aria-label="Approaches our therapists use"
            >
              {modalities.map((modality) => (
                <li
                  key={modality}
                  className="flex break-inside-avoid items-baseline gap-2 py-1.5 text-[0.95rem] text-ink/85"
                >
                  <span className="size-1.5 shrink-0 -translate-y-0.5 rounded-full bg-sand-bright" aria-hidden />
                  {modality}
                </li>
              ))}
            </ul>
          </div>
          {/* One per line, so five of them never leave one on its own. */}
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {focusAreas.map((area) => {
              const Icon = icons[area.key];
              return (
                <li key={area.key} className="flex gap-4 py-3.5 sm:items-center">
                  <Icon className="size-6 shrink-0 text-sand-deep" aria-hidden />
                  <div className="grid flex-1 gap-x-6 gap-y-1 sm:grid-cols-[12.5rem_1fr] sm:items-center">
                    <h4 className="font-serif text-lg leading-tight text-ink">{area.title}</h4>
                    <p className="text-[0.95rem] leading-snug text-ink-soft">{area.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
