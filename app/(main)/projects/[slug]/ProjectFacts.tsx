import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Artwork } from "@/sanity/lib/queries";
import type { ProjectCta } from "./projectCta";

const PLACEMENT_LABEL: Record<NonNullable<Artwork["placement"]>, string> = {
  touring: "Touring installation",
  permanent: "Permanent installation",
  exhibition: "Exhibition",
};

function place(loc?: { venueName?: string; city?: string }) {
  return [loc?.venueName, loc?.city].filter(Boolean).join(", ");
}

/**
 * Spec-sheet card beside the description: the at-a-glance facts plus the
 * page's primary action, so the booking/commission ask sits above the fold
 * instead of after the gallery. Sticky on desktop alongside long copy.
 */
export default function ProjectFacts({ artwork, cta }: { artwork: Artwork; cta: ProjectCta }) {
  const current = artwork.locations?.find((l) => l.locationState === "current");

  const facts = [
    { label: "Type", value: artwork.placement && PLACEMENT_LABEL[artwork.placement] },
    artwork.placement === "touring"
      ? { label: "Now showing", value: place(current) }
      : { label: "Location", value: place(current) || artwork.city },
    { label: "Year", value: artwork.year },
    { label: "Footprint", value: artwork.footprint },
    { label: "Typology", value: artwork.typology },
    { label: "Materials", value: artwork.materials?.join(", ") },
    { label: "Experience", value: artwork.interactive ? "Interactive" : undefined },
    {
      label: "Availability",
      value:
        artwork.status === "retired"
          ? "Retired"
          : cta.intent === "book"
            ? "Available to book"
            : undefined,
    },
  ].filter((f) => f.value);

  return (
    <aside className="border-2 border-fg bg-bg shadow-[6px_6px_0_var(--fg)] md:sticky md:top-28">
      {facts.length > 0 && (
        <dl className="divide-y divide-fg/15 px-5 font-body">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-0.5 py-3">
              <dt className="text-xs font-semibold uppercase tracking-widest text-fg">{f.label}</dt>
              <dd className="text-base leading-snug text-text-muted">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        href={cta.href}
        className="group flex items-center justify-between gap-3 border-t-2 border-fg bg-fg px-5 py-4 font-body text-base font-semibold uppercase tracking-wide text-bg transition-colors duration-150 hover:bg-lua-pink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink"
      >
        {cta.label}
        <ArrowRight
          aria-hidden
          className="size-5 transition-transform duration-150 ease-out group-hover:translate-x-1"
        />
      </Link>
    </aside>
  );
}
