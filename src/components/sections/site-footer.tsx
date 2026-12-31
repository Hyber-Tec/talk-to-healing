import { PiLifebuoy } from "react-icons/pi";

import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { BookingButton } from "@/components/booking/booking-button";
import { SectionLink } from "@/components/section-link";
import { callToAction, crisis, nav, site } from "@/lib/site";

type FooterLink = { label: string; href: string } | { label: string; book: true };

const explore: FooterLink[] = [...nav, { label: "Journal", href: "/journal" }];
const practice: FooterLink[] = [
  { label: callToAction, book: true },
  { label: "Meet the whole team", href: "/team" },
  { label: "Billing questions", href: `mailto:${site.email.billing}` },
  { label: "Get directions", href: site.address.mapUrl },
];

export function SiteFooter() {
  return (
    <footer className="relative pt-12 pb-28 sm:pb-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[17rem_auto_auto_20rem] lg:justify-between lg:gap-x-8">
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-5 max-w-xs leading-relaxed text-ink-soft">
              {site.tagline}. Compassionate talk therapy in {site.address.city}, Georgia, and online.
            </p>
          </div>

          <FooterColumn title="Explore" links={explore} />
          <FooterColumn title="Practice" links={practice} />

          <div className="col-span-2 rounded-[1.5rem] border border-sand/60 bg-sand-soft/40 p-6 lg:col-span-1">
            <p className="flex items-center gap-2 font-serif text-lg text-ink">
              <PiLifebuoy className="size-5 text-sand-deep" aria-hidden />
              Need help right now?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              We are not a crisis service. If you are in danger or thinking about harming yourself, reach out now:
            </p>
            <ul className="mt-4 flex flex-col gap-2 text-sm">
              <li>
                <a
                  href={crisis.lifeline.href}
                  className="font-semibold text-ink underline decoration-sand underline-offset-4"
                >
                  Call or text {crisis.lifeline.display}
                </a>
                <span className="text-ink-soft"> · {crisis.lifeline.label}</span>
              </li>
              <li>
                <a
                  href={crisis.georgia.href}
                  className="font-semibold text-ink underline decoration-sand underline-offset-4"
                >
                  {crisis.georgia.display}
                </a>
                <span className="text-ink-soft"> · {crisis.georgia.label}, 24/7</span>
              </li>
              <li>
                <a
                  href={crisis.emergency.href}
                  className="font-semibold text-ink underline decoration-sand underline-offset-4"
                >
                  Call {crisis.emergency.display}
                </a>
                <span className="text-ink-soft"> · Emergencies</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 text-sm text-ink-soft md:flex-row md:items-center md:justify-between">
          <p>
            © {process.env.BUILD_YEAR} {site.legalName}. All rights reserved.
          </p>
          <p>
            {site.address.street}, {site.address.city}, {site.address.region} {site.address.postalCode}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  const linkClass = "text-ink-soft transition-colors hover:text-ink";
  return (
    <nav aria-label={title}>
      <p className="text-[0.75rem] font-semibold tracking-[0.2em] text-ink uppercase">{title}</p>
      <ul className="mt-5 flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            {"book" in link ? (
              <BookingButton variant="link" className={`h-auto p-0 text-base font-normal ${linkClass}`}>
                {link.label}
              </BookingButton>
            ) : link.href.startsWith("#") ? (
              <SectionLink hash={link.href as `#${string}`} className={linkClass}>
                {link.label}
              </SectionLink>
            ) : link.href.startsWith("/") ? (
              <Link href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ) : (
              <a
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className={linkClass}
              >
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
