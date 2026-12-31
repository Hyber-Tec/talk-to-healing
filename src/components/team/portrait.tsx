import { asset, photoOf } from "@/lib/asset";

/** Someone's 4:5 portrait. The browser takes the smallest file that is sharp enough for the space and the screen. */
export function Portrait({
  slug,
  alt,
  sizes,
  eager = false,
  className,
}: {
  slug: string;
  alt: string;
  sizes: string;
  /** For a portrait at the top of a page. */
  eager?: boolean;
  className?: string;
}) {
  return (
    // next/image cannot resize in a static export, so the content pull makes all three sizes.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoOf(slug)}
      srcSet={`${asset(`/photos/small/${slug}.webp`)} 400w, ${photoOf(slug)} 800w, ${asset(`/photos/large/${slug}.webp`)} 1200w`}
      sizes={sizes}
      width={800}
      height={1000}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      // Drawn together with the text around it, so a quick scroll never catches an empty frame.
      decoding="sync"
      className={className}
    />
  );
}
