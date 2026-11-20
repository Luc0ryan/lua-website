import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArtworkCard } from "@/app/components/ArtworkCard";
import { Heading } from "@/app/components/ui/Heading";
import type { Artwork } from "@/sanity/lib/queries";

export default function RelatedWorks({ artworks }: { artworks: Artwork[] }) {
  if (artworks.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-gutter pb-24">
      <div className="mb-6 flex items-baseline justify-between gap-4 border-t-2 border-fg pt-6">
        <Heading level="h3" className="uppercase text-fg">
          More to explore
        </Heading>
        <Link
          href="/projects"
          className="group inline-flex shrink-0 items-center gap-2 font-body text-sm font-semibold uppercase tracking-widest text-fg transition-colors hover:text-lua-pink"
        >
          All projects
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-1"
          />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {artworks.map((artwork) => (
          <ArtworkCard key={artwork._id} artwork={artwork} />
        ))}
      </div>
    </section>
  );
}
