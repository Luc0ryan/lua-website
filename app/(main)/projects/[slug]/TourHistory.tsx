import Link from "next/link";
import { Heading } from "@/app/components/ui/Heading";
import type { ProjectLocation } from "@/sanity/lib/queries";

/**
 * Every stop a touring piece has made, current first then newest. Pulled
 * from the same Location documents that drive /map, so the two never drift.
 */
export default function TourHistory({ locations }: { locations: ProjectLocation[] }) {
  const stops = locations.filter((l) => l.venueName || l.city);
  if (stops.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-gutter pb-20">
      <div className="grid grid-cols-12 gap-x-8 gap-y-6 border-t-2 border-fg pt-6">
        <div className="col-span-12 md:col-span-4 lg:col-span-3">
          <Heading level="h3" className="uppercase text-fg">
            Where it&apos;s been
          </Heading>
          <p className="mt-2 font-body text-base text-text-muted">
            {stops.length} {stops.length === 1 ? "stop" : "stops"} so far
          </p>
          <Link
            href="/map"
            className="mt-4 inline-block font-body text-sm font-semibold underline underline-offset-4 transition-colors hover:text-lua-pink"
          >
            See every project on the map
          </Link>
        </div>

        <ol className="col-span-12 font-body md:col-span-8 lg:col-start-5">
          {stops.map((stop) => {
            const isCurrent = stop.locationState === "current";
            return (
              <li
                key={stop._id}
                className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-4 border-b border-fg/15 py-4 first:pt-0"
              >
                <span className="text-sm tabular-nums text-text-muted">{stop.year ?? "—"}</span>
                <span className="min-w-0">
                  <span className="block text-lg font-semibold leading-snug text-fg">
                    {stop.venueName ?? stop.city}
                  </span>
                  {stop.venueName && stop.city && (
                    <span className="block text-sm text-text-muted">{stop.city}</span>
                  )}
                </span>
                {isCurrent && (
                  <span className="whitespace-nowrap bg-fg px-2 py-0.5 text-xs font-semibold uppercase tracking-widest text-bg">
                    Now showing
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
