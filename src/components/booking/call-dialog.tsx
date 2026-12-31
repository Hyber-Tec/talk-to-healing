"use client";

import Image from "next/image";
import { PiEnvelopeSimple, PiPhone } from "react-icons/pi";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { asset } from "@/lib/asset";
import { site } from "@/lib/site";

/** How to book while no online intake service is connected: a call, or an email. */
export function CallDialog({
  open,
  onOpenChange,
  onClosed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs once it has closed, to give the keyboard its place on the page back. */
  onClosed: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onClosed();
        }}
        className="gap-0 rounded-[2rem] bg-cream p-7 sm:max-w-md sm:p-9"
      >
        <Image src={asset("/brand/logo-mark.svg")} alt="" width={48} height={44} unoptimized className="h-11 w-auto" />
        <DialogTitle className="mt-5 pr-6 font-serif text-[1.7rem] leading-tight font-normal text-ink">
          Start with a free call
        </DialogTitle>
        <DialogDescription className="mt-3 text-base leading-relaxed text-ink-soft">
          Call or email us to set up a free 15-minute phone call. We will suggest the therapist who fits you best. No
          cost, no commitment.
        </DialogDescription>
        <div className="mt-7 flex flex-col gap-3">
          <Button asChild size="lg" className="h-13 rounded-full text-base">
            <a href={site.phone.href}>
              <PiPhone aria-hidden /> Call {site.phone.display}
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-13 rounded-full border-ink/15 bg-white/50 text-base text-ink hover:bg-white/80"
          >
            <a href={`mailto:${site.email.general}?subject=${encodeURIComponent("Free consultation")}`}>
              <PiEnvelopeSimple aria-hidden /> Email us
            </a>
          </Button>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-ink-soft">
          If you email, please leave out medical details. Just your name, number, and a good time to call. In a crisis,
          call or text 988, or call 911.
        </p>
      </DialogContent>
    </Dialog>
  );
}
