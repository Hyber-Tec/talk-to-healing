"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

import { BookingDialog } from "@/components/booking/booking-dialog";
import { CallDialog } from "@/components/booking/call-dialog";
import { takesOnlineRequests } from "@/lib/consultation";

type BookingContextValue = {
  /** Opens the free-consultation request, optionally with a therapist already chosen. */
  openBooking: (therapist?: string) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [therapist, setTherapist] = useState<string | undefined>();
  // A new key per opening gives every request a fresh form.
  const [session, setSession] = useState(0);

  const openedFrom = useRef<HTMLElement | null>(null);

  const openBooking = useCallback((slug?: string) => {
    openedFrom.current = document.activeElement as HTMLElement | null;
    setTherapist(slug);
    setSession((value) => value + 1);
    setOpen(true);
  }, []);

  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      {takesOnlineRequests ? (
        <BookingDialog key={session} open={open} onOpenChange={setOpen} initialTherapist={therapist} />
      ) : (
        <CallDialog open={open} onOpenChange={setOpen} onClosed={() => openedFrom.current?.focus()} />
      )}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) throw new Error("useBooking must be used inside <BookingProvider>");
  return context;
}
