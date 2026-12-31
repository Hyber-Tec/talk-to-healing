"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useMotionValueEvent, useScroll } from "motion/react";
import { PiEnvelopeSimple, PiPhone } from "react-icons/pi";

import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Call and email within reach of a thumb, on phones only, once the first screen has scrolled away.
 * Therapist profiles leave it out: beside one person's name, the practice's number could pass for theirs.
 */
export function ContactBar() {
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const [shown, setShown] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShown(y > 500));
  if (/^\/team\/./.test(pathname)) return null;
  const link = "flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-base font-medium";

  return (
    <div
      inert={!shown}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t border-border bg-cream px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] transition-transform duration-300 sm:hidden",
        !shown && "translate-y-full",
      )}
    >
      <a href={site.phone.href} className={cn(link, "bg-ink text-cream")}>
        <PiPhone className="size-5" aria-hidden /> Call us
      </a>
      <a href={`mailto:${site.email.general}`} className={cn(link, "border border-ink/20 bg-white text-ink")}>
        <PiEnvelopeSimple className="size-5" aria-hidden /> Email us
      </a>
    </div>
  );
}
