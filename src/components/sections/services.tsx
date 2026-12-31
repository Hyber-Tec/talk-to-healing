import type { IconType } from "react-icons";
import {
  PiArrowUpRight,
  PiCirclesThree,
  PiGlobeHemisphereWest,
  PiHeart,
  PiLeaf,
  PiStudent,
  PiUsersThree,
} from "react-icons/pi";

import { BookingTrigger } from "@/components/booking/booking-button";
import { SectionHeading } from "@/components/sections/section-heading";
import { services, type ServiceKey } from "@/lib/site";

const icons: Record<ServiceKey, IconType> = {
  individual: PiLeaf,
  couples: PiHeart,
  family: PiUsersThree,
  teens: PiStudent,
  groups: PiCirclesThree,
  immigration: PiGlobeHemisphereWest,
};

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative py-12 sm:py-16 lg:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="services-title"
            eyebrow="How we can help"
            title={
              <>
                Care for every part of <span className="text-sand-bright italic">your story</span>
              </>
            }
            description="Whether you come alone, with a partner, or as a family, we meet you where you are."
          />
        </div>

        <ul className="mt-9 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = icons[service.key];
            return (
              <li
                key={service.key}
                className="flex gap-4 rounded-[1.5rem] border border-border/80 bg-card/80 p-5 sm:p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage text-ink">
                  <Icon className="size-5.5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-serif text-xl leading-tight text-ink">{service.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{service.body}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <BookingTrigger className="group mt-4 flex w-full items-center justify-between gap-5 rounded-[1.5rem] bg-sand-soft/60 px-5 py-5 text-left transition-colors hover:bg-sand-soft sm:px-7">
          <span className="text-ink">
            <span className="font-serif text-xl">Not sure where to start?</span>{" "}
            <span className="block text-[0.95rem] leading-relaxed text-ink/80 sm:mt-1">
              That is okay. A free 15-minute call is a gentle first step, and we will help you find the right fit.
            </span>
          </span>
          <PiArrowUpRight
            className="size-10 shrink-0 rounded-full bg-white/80 p-2.5 text-ink transition-transform duration-300 group-hover:rotate-45"
            aria-hidden
          />
        </BookingTrigger>
      </div>
    </section>
  );
}
