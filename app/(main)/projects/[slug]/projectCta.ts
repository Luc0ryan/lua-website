import type { Artwork } from "@/sanity/lib/queries";

export type ProjectCta = {
  intent: "book" | "commission";
  /** Short button label. */
  label: string;
  /** Closing-band headline. */
  heading: string;
  /** Closing-band supporting line. */
  sub: string;
  href: string;
};

/**
 * What a visitor can do next from this project. Touring and exhibition
 * pieces that aren't retired can be booked as-is. Permanent pieces live on
 * their site and retired ones are gone, so those pitch a new commission.
 */
export function projectCta(artwork: Pick<Artwork, "title" | "placement" | "status">): ProjectCta {
  const bookable = artwork.placement !== "permanent" && artwork.status !== "retired";
  const intent = bookable ? "book" : "commission";
  const href = `/contact?title=${encodeURIComponent(artwork.title)}&intent=${intent}`;

  if (bookable) {
    return {
      intent,
      label: "Book this piece",
      heading:
        artwork.placement === "touring"
          ? `Bring ${artwork.title} to your city`
          : `Book ${artwork.title} for your event`,
      sub: "Tell us your venue, dates and audience, and we'll take it from there.",
      href,
    };
  }

  return {
    intent,
    label: "Commission a piece",
    heading: "Want something like this for your site?",
    sub: "Tell us about your site and budget, and we'll take it from there.",
    href,
  };
}
