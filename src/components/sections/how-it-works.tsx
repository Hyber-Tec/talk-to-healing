import type { IconType } from "react-icons";
import { PiCalendarCheck, PiChatsCircle, PiHandHeart } from "react-icons/pi";

import { HeartArrow } from "@/components/icons/heart-arrow";
import { SectionHeading } from "@/components/sections/section-heading";
import { steps } from "@/lib/site";

const stepIcons: IconType[] = [PiChatsCircle, PiHandHeart, PiCalendarCheck, HeartArrow];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="relative py-12 sm:py-16 lg:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="how-title"
          eyebrow="Getting started"
          title={
            <>
              Your first steps, <span className="text-sand-bright italic">gently</span>
            </>
          }
          description="Reaching out is often the hardest part. Here is exactly what happens next, so nothing feels uncertain."
        />

        <ol className="mt-9 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = stepIcons[index];
            return (
              // The four parts share their rows with the cards beside them, so titles and dividers line up.
              <li
                key={step.title}
                className="flex flex-col rounded-[1.5rem] card-raised p-5 sm:row-span-4 sm:grid sm:grid-rows-subgrid sm:gap-y-0 sm:p-6"
              >
                <p className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-full bg-ink font-serif text-sm text-cream">
                    {index + 1}
                  </span>
                  <Icon className="size-6 text-sand-deep" aria-hidden />
                </p>
                <h3 className="mt-4 font-serif text-xl leading-tight text-ink">{step.title}</h3>
                <p className="mt-2 mb-4 text-[0.95rem] leading-relaxed text-ink-soft">{step.body}</p>
                <p className="mt-auto border-t border-border pt-3 text-sm font-medium text-ink sm:mt-0">{step.note}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
