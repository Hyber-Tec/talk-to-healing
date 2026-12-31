import type { ArticleImage as Picture } from "@/content/schema";
import { imageAt } from "@/lib/articles";

const widths = [480, 800, 1200, 1600];

/** A picture from the editor, sized by the browser. Its real dimensions hold its place while it loads. */
export function ArticleImage({
  image,
  sizes,
  eager = false,
  decorative = false,
  className,
}: {
  image: Picture;
  sizes: string;
  /** For a picture at the top of a page. */
  eager?: boolean;
  /** True when the text beside it already says what the link is. */
  decorative?: boolean;
  className?: string;
}) {
  const available = widths.filter((width, index) => index === 0 || width <= image.width);
  return (
    // next/image cannot resize in a static export; Sanity's image servers do it instead.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageAt(image, 1200)}
      srcSet={available.map((width) => `${imageAt(image, width)} ${Math.min(width, image.width)}w`).join(", ")}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={decorative ? "" : image.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
