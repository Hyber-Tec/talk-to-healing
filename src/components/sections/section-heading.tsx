import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  id,
  as: Heading = "h2",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  id?: string;
  /** The page's own title uses h1; every section below it uses the default h2. */
  as?: "h1" | "h2";
}) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center", className)}>
      <div>
        <p
          className={cn(
            "flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.2em] text-sand-deep uppercase",
            centered && "justify-center",
          )}
        >
          <span aria-hidden className="h-px w-8 bg-sand" />
          {eyebrow}
          {centered && <span aria-hidden className="h-px w-8 bg-sand" />}
        </p>
      </div>
      <div>
        <Heading
          id={id}
          className="mt-4 font-serif text-[2.1rem] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-ink sm:text-[2.6rem] lg:text-5xl"
        >
          {title}
        </Heading>
      </div>
      {description && (
        <div>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-pretty text-ink-soft sm:text-lg">{description}</p>
        </div>
      )}
    </div>
  );
}
