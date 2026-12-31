"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PiArrowRight, PiChatsCircle, PiPhoneCall, PiShieldCheck, PiTranslate } from "react-icons/pi";

import { DrawnMark } from "@/components/brand/drawn-mark";
import { BookingButton } from "@/components/booking/booking-button";
import { Button } from "@/components/ui/button";
import { callToAction, clinicians, languages } from "@/lib/site";
import { asset, faceOf } from "@/lib/asset";

const proof = [
  { icon: PiChatsCircle, label: "Free 15-minute call" },
  { icon: PiShieldCheck, label: "Most major insurance" },
  { icon: PiTranslate, label: `${languages.length} languages spoken` },
];

/** The first therapists in the order the practice keeps its team, so no one who has left is ever shown. */
const stack = clinicians.slice(0, 4).map((member) => member.slug);

/** Real faces, early: a row of the first therapists and how many more there are. */
function Faces() {
  return (
    <span className="flex -space-x-3">
      {stack.map((slug) => (
        <Image
          key={slug}
          src={faceOf(slug)}
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover ring-2 ring-white"
        />
      ))}
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-[0.8rem] font-semibold text-cream ring-2 ring-white">
        +{clinicians.length - stack.length}
      </span>
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Gentle parallax depth between the portrait and its cards; held still for reduced motion.
  const depth = useReducedMotion() ? 0 : 1;
  const archY = useTransform(scrollYProgress, [0, 1], [0, 60 * depth]);
  const bubbleY = useTransform(scrollYProgress, [0, 1], [0, -50 * depth]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -90 * depth]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative isolate overflow-hidden pt-26 pb-10 sm:pt-32 sm:pb-14 lg:pt-34 lg:pb-18"
    >
      <HeroBackdrop />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-10 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="relative z-10 max-w-xl lg:max-w-none">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-ink/10 bg-white/60 py-1.5 pr-4 pl-3 text-[0.82rem] font-medium text-ink/80">
            <span className="size-2 rounded-full bg-sage-deep" aria-hidden />
            In person in Johns Creek & online
          </p>

          <h1 className="mt-6 font-serif text-[2.6rem] leading-[1.05] font-normal tracking-[-0.025em] text-balance text-ink sm:text-[3.6rem] lg:text-[3.7rem] xl:text-[4.2rem]">
            Therapy in Johns&nbsp;Creek, <span className="text-sand-bright italic">your safe healing place.</span>
          </h1>

          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-pretty text-ink-soft sm:text-[1.2rem]">
            Warm, culturally sensitive care for individuals, couples, families, children, and teens, from a team that
            speaks {languages.length} languages.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <BookingButton
              size="lg"
              className="group h-13 rounded-full px-7 text-base shadow-[0_10px_30px_-10px_rgba(41,75,82,0.55)]"
            >
              {callToAction}
              <PiArrowRight
                className="size-4.5 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden
              />
            </BookingButton>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-13 rounded-full border-ink/15 bg-white/50 px-7 text-base text-ink hover:bg-white/80"
            >
              <a href="#team">Meet our therapists</a>
            </Button>
          </div>

          <a href="#team" className="mt-8 flex items-center gap-4 sm:hidden">
            <Faces />
            <span className="text-sm leading-snug font-semibold text-ink">
              {clinicians.length} therapists,
              <br />
              {languages.length} languages
            </span>
          </a>

          <ul className="mt-9 hidden flex-wrap gap-x-6 gap-y-3 sm:flex">
            {proof.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-[0.92rem] font-medium text-ink/75">
                <Icon className="size-5 text-sand-deep" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto hidden aspect-[10/11] w-full max-w-[30rem] sm:block lg:max-w-none">
          <motion.div
            style={{ y: archY }}
            className="arch-container absolute inset-y-0 right-[11%] left-[11%] sm:right-[2%] sm:left-auto sm:w-[68%]"
          >
            <div className="absolute inset-0 translate-x-3.5 translate-y-3.5 arch bg-sand-soft" />
            <div className="relative h-full overflow-hidden arch bg-linen ring-1 ring-ink/5">
              {/*
               * Lead with the visitor's experience, not a clinician: a quiet seat waiting for you.
               * Photo by Clay Banks on Unsplash (Unsplash License), mirrored, cropped, and lightened for the page.
               * https://unsplash.com/photos/cozy-armchair-by-a-window-with-a-garden-view-CjmHORCoIfw
               */}
              <Image
                src={asset("/images/hero-alcove-seat.jpg")}
                alt="A soft armchair in a quiet, sunlit alcove beside an open window"
                fill
                loading="eager"
                fetchPriority="high"
                quality={85}
                sizes="(min-width: 1024px) 30vw, 68vw"
                className="object-cover object-[50%_75%]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-sand/15 via-transparent to-sand/10 mix-blend-soft-light" />
            </div>
          </motion.div>

          <motion.div
            style={{ y: bubbleY }}
            className="absolute top-[12%] left-0 hidden w-[46%] max-w-[14rem] sm:block"
          >
            <motion.div>
              <div className="animate-float rounded-3xl border border-white/80 bg-white/95 p-4 shadow-[0_18px_40px_-18px_rgba(29,55,60,0.35)] backdrop-blur-md">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-sage text-ink">
                    <PiPhoneCall className="size-4.5" aria-hidden />
                  </span>
                  <p className="text-sm leading-tight font-semibold text-ink">Free 15-min call</p>
                </div>
                <p className="mt-2 text-[0.82rem] leading-snug text-ink-soft">
                  Call or email us, and we suggest the right therapist.
                </p>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            style={{ y: cardY }}
            className="absolute bottom-[24%] left-[3%] hidden w-[48%] max-w-[14.5rem] sm:block lg:bottom-[15%] xl:bottom-[24%]"
          >
            <motion.div>
              <div className="animate-float rounded-3xl border border-white/80 bg-white/95 p-4 shadow-[0_18px_40px_-18px_rgba(29,55,60,0.35)] backdrop-blur-md [animation-delay:-3.5s]">
                <Faces />
                <p className="mt-3 text-sm leading-tight font-semibold text-ink">
                  {clinicians.length} therapists, {languages.length} languages
                </p>
                <p className="mt-1 text-[0.82rem] leading-snug text-ink-soft">One caring team.</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Slow-drifting light in the brand's soft tones, adapted from Aceternity's Background Gradient Animation. */
function HeroBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-[20%] -left-[10%] size-[46rem] animate-drift-1 rounded-full bg-[radial-gradient(closest-side,rgba(227,234,224,0.95),rgba(227,234,224,0))]" />
      <div className="absolute top-[5%] -right-[15%] size-[44rem] animate-drift-2 rounded-full bg-[radial-gradient(closest-side,rgba(239,224,201,0.9),rgba(239,224,201,0))]" />
      <div className="absolute -bottom-[25%] left-[25%] size-[40rem] animate-drift-3 rounded-full bg-[radial-gradient(closest-side,rgba(242,227,220,0.85),rgba(242,227,220,0))]" />
      <div className="absolute inset-0 bg-grain opacity-70" />
      {/* Phones have no room for the photo, so the logo draws itself behind the words instead. */}
      <DrawnMark className="absolute top-18 -right-3 w-[17rem] animate-settle opacity-20 motion-reduce:animate-none sm:hidden" />
    </div>
  );
}
