import type { Metadata } from "next";
import Link from "next/link";
import { PiArrowRight } from "react-icons/pi";

import { SectionHeading } from "@/components/sections/section-heading";
import { SiteFooter } from "@/components/sections/site-footer";
import { SiteHeader } from "@/components/sections/site-header";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: `Page not found | ${site.name}`, robots: { index: false } };

const links = [
  { href: "/team", label: "Meet our therapists" },
  { href: "/#services", label: "What we help with" },
  { href: "/#insurance", label: "Insurance we accept" },
  { href: "/#contact", label: "Call or email us" },
];

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto min-h-[70svh] max-w-6xl px-5 pt-36 pb-16 sm:px-8 sm:pt-44">
        <SectionHeading
          as="h1"
          eyebrow="Page not found"
          title={
            <>
              This page has <span className="text-sand-bright italic">moved on</span>
            </>
          }
          description="The address may be old or mistyped. One of these may be what you were looking for."
        />
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-full items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/80 px-5 py-4 font-medium text-ink transition-colors hover:bg-white"
              >
                {label} <PiArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </>
  );
}
