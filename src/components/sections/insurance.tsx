import { PiEnvelopeSimple, PiReceipt, PiShieldCheck } from "react-icons/pi";

import { InsuranceLogo } from "@/components/insurance/insurance-logo";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { planTiles, policies, site } from "@/lib/site";

export function Insurance() {
  return (
    <section id="insurance" aria-labelledby="insurance-title" className="relative py-12 sm:py-16 lg:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* On phones the plans come right after the heading, and the notice after them. */}
        <div className="grid gap-x-16 gap-y-6 sm:gap-y-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              id="insurance-title"
              eyebrow="Insurance"
              title={
                <>
                  Plans we <span className="text-sand-bright italic">accept</span>
                </>
              }
              description="We are in network with most major plans, and self-pay clients are always welcome. Ask us about your coverage, and we will walk you through it."
            />
            <div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 rounded-full px-6 text-[0.95rem]">
                  <a href={`mailto:${site.email.billing}`}>
                    <PiEnvelopeSimple aria-hidden /> Ask about my coverage
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-full border-ink/15 bg-transparent px-6 text-[0.95rem] text-ink"
                >
                  <a href={site.phone.href}>Call {site.phone.display}</a>
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] card-raised p-3 sm:p-4 lg:col-span-2">
            {/* Every tile is the same size, and a shorter last row sits in the middle. */}
            <ul className="flex flex-wrap justify-center gap-2">
              {planTiles.map(({ brand, names }) => (
                <li
                  key={names[0]}
                  className="group flex w-[calc(50%-0.25rem)] flex-col items-center justify-between gap-2 rounded-2xl border border-border bg-white px-3 pt-4 pb-3 text-center sm:w-[calc(25%-0.375rem)] lg:w-[calc(100%/7-0.4286rem)]"
                >
                  <span className="flex h-10 items-center">
                    {brand ? (
                      <InsuranceLogo brand={brand} area={2300} maxWidth={112} decorative />
                    ) : (
                      <PiShieldCheck className="size-7 text-ink/50" aria-hidden />
                    )}
                  </span>
                  <span className="text-[0.8rem] leading-tight text-ink-soft">{names.join(" + ")}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 px-2 pb-1 text-sm text-ink-soft">
              Plans change. Please confirm your coverage with us before your first session.
            </p>
          </div>

          {/* Level with the heading on large screens. */}
          <p className="flex gap-3 self-start rounded-2xl bg-linen p-5 text-sm leading-relaxed text-ink-soft lg:col-start-2 lg:row-start-1 lg:mt-9">
            <PiReceipt className="mt-0.5 size-5 shrink-0 text-sand-deep" aria-hidden />
            <span>
              <span className="font-semibold text-ink">Good Faith Estimate. </span>
              {policies.goodFaithEstimate}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
