import { Portrait } from "@/components/team/portrait";
import { BookingButton } from "@/components/booking/booking-button";
import { callToAction, clinicians } from "@/lib/site";

/** Three of the team beside the statement; the ones the home page has shown least so far. */
const people = clinicians.slice(-3);

/** The visitor's own feelings, answered by real faces. An office photo can take their place once there is one. */
export function Empathy() {
  return (
    <section aria-label="You are not alone" className="px-3 sm:px-5">
      <div className="mx-auto max-w-[90rem] overflow-hidden rounded-[2.5rem] bg-ink px-5 py-12 text-cream sm:px-8 lg:py-14">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <p className="font-serif text-[1.7rem] leading-[1.3] text-balance sm:text-[2.2rem] lg:text-[2.5rem] lg:leading-[1.22]">
              Whatever you are carrying, whether it is anxiety, grief, or the quiet weight of always being the strong
              one, <span className="text-sand italic">you do not have to carry it alone.</span>
            </p>
            <BookingButton
              size="lg"
              className="mt-8 h-12 rounded-full bg-sand px-6 text-base text-ink-deep hover:bg-sand/90"
            >
              {callToAction}
            </BookingButton>
          </div>
          <ul className="mx-auto flex w-full max-w-md items-end justify-center gap-3 sm:gap-4">
            {people.map((member, index) => (
              <li key={member.slug} className={index === 1 ? "w-[38%]" : "w-[31%]"}>
                <div className="arch-container">
                  <div className="overflow-hidden arch bg-linen">
                    <Portrait
                      slug={member.slug}
                      alt={`${member.name}, ${member.role}`}
                      sizes="11rem"
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
