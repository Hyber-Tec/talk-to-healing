import Link from "next/link";
import { PiArrowRight } from "react-icons/pi";

import { SectionHeading } from "@/components/sections/section-heading";
import { TherapistGrid } from "@/components/team/therapist-grid";
import { listNames, staff } from "@/lib/site";

export function Team() {
  return (
    <section
      id="team"
      aria-labelledby="team-title"
      className="relative section-blend py-12 [--below:color-mix(in_oklab,var(--color-linen),var(--color-sage))] [--tint:var(--color-linen)] sm:py-16 lg:py-18"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          id="team-title"
          eyebrow="Meet our therapists"
          title={
            <>
              People who <span className="text-sand-bright italic">understand</span>
            </>
          }
          description="Many share the cultures and languages of the families they serve. Tell us what you need, and we will suggest who fits."
        />

        <TherapistGrid preview />

        <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-ink/10 pt-6 sm:flex-row sm:items-center">
          {staff.length > 0 && (
            <p className="text-ink-soft">
              Supported behind the scenes by {listNames(staff.map((member) => member.name.split(" ")[0]))}.
            </p>
          )}
          <Link
            href="/team"
            className="inline-flex shrink-0 items-center gap-1.5 font-medium text-ink underline decoration-sand decoration-2 underline-offset-[6px] transition-colors hover:text-sand-deep"
          >
            Meet the whole team <PiArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
