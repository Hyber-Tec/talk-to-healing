import type { IconType } from "react-icons";
import { PiArrowRight, PiEnvelopeSimple, PiMapPin, PiPhone } from "react-icons/pi";

import { BookingButton } from "@/components/booking/booking-button";
import { DuskSky, DuskWater } from "@/components/sea/dusk";
import { Button } from "@/components/ui/button";
import { callToAction, site } from "@/lib/site";

const details: { icon: IconType; label: string; lines: { text: string; href?: string }[] }[] = [
  {
    icon: PiMapPin,
    label: "Visit",
    lines: [
      {
        text: `${site.address.street}\n${site.address.city}, ${site.address.region} ${site.address.postalCode}`,
        href: site.address.mapUrl,
      },
    ],
  },
  {
    icon: PiPhone,
    label: "Call",
    lines: [{ text: site.phone.display, href: site.phone.href }, { text: `Fax ${site.fax}` }],
  },
  {
    icon: PiEnvelopeSimple,
    label: "Email",
    lines: [
      { text: site.email.general, href: `mailto:${site.email.general}` },
      { text: site.email.billing, href: `mailto:${site.email.billing}` },
    ],
  },
];

export function ContactCta() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative mx-auto max-w-6xl px-5 pb-3 sm:px-8 sm:pb-5"
    >
      <div className="overflow-hidden rounded-[2rem] bg-ink text-cream">
        <div className="relative isolate px-5 pt-10 pb-44 sm:px-10 sm:pt-14 sm:pb-36 lg:px-14">
          <DuskSky />
          <h2
            id="contact-title"
            className="max-w-3xl font-serif text-[2.3rem] leading-[1.08] tracking-[-0.02em] text-balance sm:text-5xl lg:text-6xl"
          >
            Your safe healing place is <span className="text-sand italic">one conversation away.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/75">
            Start with a free 15-minute call. We will listen, answer your questions, suggest a therapist who fits, and
            help you take the next step at your own pace.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <BookingButton
              size="lg"
              className="group h-13 rounded-full bg-sand px-7 text-base text-ink-deep hover:bg-sand/90"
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
              className="h-13 rounded-full border-white/25 bg-transparent px-7 text-base text-cream hover:bg-white/10 hover:text-cream"
            >
              <a href={site.phone.href}>
                <PiPhone aria-hidden /> {site.phone.display}
              </a>
            </Button>
          </div>
        </div>

        <div className="relative isolate px-5 pt-24 pb-10 sm:px-10 sm:pb-14 lg:px-14">
          <DuskWater />
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {details.map(({ icon: Icon, label, lines }) => (
              // Alone on the second row of a tablet, the email addresses get the whole width.
              <div key={label} className="sm:last:col-span-2 lg:last:col-span-1">
                <div className="flex gap-3 sm:gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/8 text-sand">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.75rem] font-semibold tracking-[0.2em] text-sand uppercase">{label}</p>
                    {lines.map((line) =>
                      line.href ? (
                        <a
                          key={line.text}
                          href={line.href}
                          target={line.href.startsWith("http") ? "_blank" : undefined}
                          rel={line.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="mt-1.5 block break-words whitespace-pre-line text-cream/90 transition-colors hover:text-sand"
                        >
                          <Breakable text={line.text} />
                        </a>
                      ) : (
                        <p key={line.text} className="mt-1.5 text-cream/80">
                          {line.text}
                        </p>
                      ),
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Lets an email address wrap after its @ when space is tight, never in the middle of a word. */
function Breakable({ text }: { text: string }) {
  const at = text.indexOf("@") + 1;
  if (at === 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <wbr />
      {text.slice(at)}
    </>
  );
}
