import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { getArtworkBySlug, getProjectSlugs, getRelatedArtworks } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import { buildGalleryRows } from "./buildGalleryRows";
import RelatedWorks from "./RelatedWorks";
import ProjectFacts from "./ProjectFacts";
import TourHistory from "./TourHistory";
import ProjectClosingCta from "./ProjectClosingCta";
import { projectCta } from "./projectCta";
import { Heading } from "@/app/components/ui/Heading";
import { projectSubtitle } from "@/lib/projectSubtitle";
import { hotspotPosition } from "@/lib/hotspot";

type Props = { params: Promise<{ slug: string }> };

const siteUrl = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

// Rich-text links come from Studio; allow only web, mail, tel and relative
// links so a stray javascript: URL can never render.
const SAFE_HREF = /^(https?:|mailto:|tel:|\/)/i;

const sectionBodyComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ value, children }) => (
      <a
        href={SAFE_HREF.test(value?.href ?? "") ? value.href : undefined}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 text-fg transition-colors hover:text-fg/70"
      >
        {children}
      </a>
    ),
  },
};

// Pre-build every published project at deploy. Projects published later
// still work: Next renders them on first visit, then caches them too. Either
// way pages re-check Sanity every 60s (see sanityFetch).
export async function generateStaticParams() {
  const projects = await getProjectSlugs().catch(() => []);
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artwork = await getArtworkBySlug(slug);
  if (!artwork) return {};

  const description =
    artwork.description?.trim() ||
    [artwork.title, projectSubtitle(artwork)].filter(Boolean).join(" — ");
  const image = artwork.image
    ? urlFor(artwork.image).width(1200).height(630).fit("crop").url()
    : undefined;

  return {
    title: `${artwork.title} — Looking Up Arts`,
    description,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: artwork.title,
      description,
      type: "article",
      images: image ? [{ url: image, width: 1200, height: 630, alt: artwork.title }] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

const PLACEMENT_EYEBROW = {
  touring: "Touring installation",
  permanent: "Permanent installation",
  exhibition: "Exhibition",
} as const;

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const artwork = await getArtworkBySlug(slug);
  if (!artwork) notFound();

  const related = await getRelatedArtworks(artwork._id, artwork.placement);

  const heroUrl = artwork.image ? urlFor(artwork.image).url() : null;
  const subtitle = projectSubtitle(artwork);
  const cta = projectCta(artwork);

  // Description is a plain text field: a blank line starts a new paragraph,
  // and the first paragraph is set larger as the lede.
  const paragraphs = (artwork.description ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const [lede, ...body] = paragraphs;

  // Filters out empty array slots (added in Studio but never uploaded to) —
  // those have no asset ref and would crash urlFor() downstream.
  const galleryImages = (artwork.gallery ?? []).filter((img) => img.asset?._ref);
  const galleryRows = buildGalleryRows(galleryImages);
  const sections = (artwork.sections ?? []).filter((s) => s.image?.asset?._ref);
  const showTour = artwork.placement === "touring" && (artwork.locations?.length ?? 0) > 0;
  const hasCredits =
    (artwork.crew && artwork.crew.length > 0) || (artwork.press && artwork.press.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: artwork.title,
    url: `${siteUrl}/projects/${slug}`,
    description: artwork.description?.trim() || undefined,
    image: heroUrl ?? undefined,
    dateCreated: artwork.year ? String(artwork.year) : undefined,
    artMedium: artwork.materials?.join(", ") || undefined,
    artform: "Installation art",
    creator: { "@type": "Organization", name: "Looking Up Arts", url: siteUrl },
  };

  // Running photo count at the start of each row, for numbered alt text.
  const rowOffsets = galleryRows.map((_, i) =>
    galleryRows.slice(0, i).reduce((n, r) => n + r.items.length, 0)
  );

  return (
    <main>
      <script
        type="application/ld+json"
        // Escape "<" so a title containing "</script>" can't break out.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Hero — aspect-ratio driven so the crop stays close to the source
          image's own proportions instead of an arbitrary viewport fraction;
          max-h keeps hero + card confined to the fold on short viewports.
          The crop follows the Studio hotspot. */}
      <section className="relative -mt-28 aspect-video max-h-[85svh] min-h-105 w-full overflow-hidden bg-neutral-200">
        {heroUrl && (
          <Image
            src={heroUrl}
            alt={artwork.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: hotspotPosition(artwork.image) }}
          />
        )}
        <div className="absolute inset-x-0 bottom-8 mx-auto w-full max-w-screen-2xl px-gutter">
          <div className="w-fit max-w-[85%] bg-white px-6 py-5 shadow-[inset_0_0_0_2px_var(--fg),8px_8px_0_var(--fg)] md:px-8 md:py-6">
            {artwork.placement && (
              <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-fg">
                {PLACEMENT_EYEBROW[artwork.placement]}
              </p>
            )}
            <Heading
              as="h1"
              level="h2"
              className="project-title text-3xl leading-tight text-fg md:text-4xl"
            >
              {artwork.title}
            </Heading>
            {subtitle && artwork.placement !== "touring" && (
              <p className="mt-1 font-body text-lg uppercase text-gray-label md:text-xl">{subtitle}</p>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-screen-2xl px-gutter pt-10 pb-20 md:pt-12">
        <Link
          href="/projects"
          className="group mb-10 inline-flex items-center gap-2 font-body text-sm font-semibold uppercase tracking-widest text-fg transition-colors hover:text-lua-pink md:mb-14"
        >
          <ArrowLeft
            aria-hidden
            className="size-4 transition-transform duration-150 ease-out group-hover:-translate-x-1"
          />
          All projects
        </Link>

        {/* Facts card left (cols 1-4 / 1-3), story right (cols 5-12) */}
        <div className="grid grid-cols-12 gap-x-8 gap-y-12">
          <div className="col-span-12 md:col-span-4 lg:col-span-3">
            <ProjectFacts artwork={artwork} cta={cta} />
          </div>

          {(lede || artwork.quote) && (
            <div className="col-span-12 flex max-w-180 flex-col gap-6 md:col-span-8 lg:col-start-5">
              {lede && (
                <p className="whitespace-pre-line font-body text-xl font-medium leading-snug text-fg md:text-2xl">
                  {lede}
                </p>
              )}
              {body.map((p, i) => (
                <p
                  key={i}
                  className="whitespace-pre-line font-body text-base leading-relaxed text-fg/85 md:text-lg"
                >
                  {p}
                </p>
              ))}
              {artwork.quote && (
                <blockquote className="mt-6 border-l-4 border-lua-pink pl-6">
                  <p className="font-heading text-2xl font-medium leading-snug text-fg md:text-3xl">
                    &ldquo;{artwork.quote.trim()}&rdquo;
                  </p>
                </blockquote>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Optional content-break sections */}
      {sections.map((section, i) => (
        <section key={i} className="mx-auto w-full max-w-screen-2xl px-gutter pb-20">
          <div className="relative aspect-16/9 w-full overflow-hidden rounded-[2px] bg-neutral-200">
            <Image
              src={urlFor(section.image).url()}
              alt={section.title ? `${artwork.title}: ${section.title}` : artwork.title}
              fill
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: hotspotPosition(section.image) }}
            />
          </div>
          {/* 1:4:1 — title, text, empty pillar. Gap is 1/3 of a column: 6w + 5(w/3) = 100% → gap = 100%/23. */}
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[repeat(6,minmax(0,1fr))] md:gap-x-[calc(100%/23)]">
            <Heading level="h3" className="uppercase text-fg [overflow-wrap:anywhere]">
              {section.title}
            </Heading>
            <div className="font-body text-base font-normal leading-relaxed text-fg md:col-span-4 md:text-lg">
              <PortableText value={section.body} components={sectionBodyComponents} />
            </div>
          </div>
        </section>
      ))}

      {/* Gallery — large rows go full width, small rows group into a 3-up grid
          (stacking to one column on phones) */}
      {galleryRows.length > 0 && (
        <section
          aria-label={`${artwork.title} photos`}
          className="mx-auto flex w-full max-w-screen-2xl flex-col gap-2 px-gutter pb-20"
        >
          {galleryRows.map((row, i) => {
            const gridCols =
              row.items.length === 3
                ? "sm:grid-cols-3"
                : row.items.length === 2
                  ? "sm:grid-cols-2"
                  : "";
            const smallSizes =
              row.items.length === 3
                ? "(max-width: 640px) 100vw, 33vw"
                : row.items.length === 2
                  ? "(max-width: 640px) 100vw, 50vw"
                  : "100vw";
            return (
              <div key={i} className={row.size === "large" ? "" : `grid grid-cols-1 gap-2 ${gridCols}`}>
                {row.items.map((img, j) => {
                  const photoNumber = rowOffsets[i] + j + 1;
                  return (
                    <div
                      key={j}
                      className={`relative overflow-hidden rounded-[2px] bg-neutral-200 ${
                        row.size === "large" ? "aspect-16/9 w-full" : "aspect-4/5"
                      }`}
                    >
                      <Image
                        src={urlFor(img).url()}
                        alt={`${artwork.title}, photo ${photoNumber}`}
                        fill
                        sizes={row.size === "large" ? "100vw" : smallSizes}
                        className="object-cover"
                        style={{ objectPosition: hotspotPosition(img) }}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>
      )}

      {showTour && <TourHistory locations={artwork.locations!} />}

      {/* Credits — crew and press */}
      {hasCredits && (
        <section className="mx-auto w-full max-w-screen-2xl px-gutter pb-20">
          <div className="grid grid-cols-12 gap-x-8 gap-y-6 border-t-2 border-fg pt-6">
            <Heading level="h3" className="col-span-12 uppercase text-fg md:col-span-4 lg:col-span-3">
              Credits
            </Heading>
            <div className="col-span-12 grid grid-cols-1 gap-8 font-body sm:grid-cols-2 md:col-span-8 lg:col-start-5">
              {artwork.crew && artwork.crew.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-fg">Crew</p>
                  <ul className="mt-2 flex flex-col gap-1 text-base text-text-muted">
                    {artwork.crew.map((name, i) => (
                      <li key={i}>{name}</li>
                    ))}
                  </ul>
                </div>
              )}
              {artwork.press && artwork.press.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-fg">Press</p>
                  <ul className="mt-2 flex flex-col gap-1 text-base text-text-muted">
                    {artwork.press.map((p, i) => (
                      <li key={i}>
                        {p.url && SAFE_HREF.test(p.url) ? (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2 transition-colors hover:text-fg"
                          >
                            {p.text || p.url}
                          </a>
                        ) : (
                          p.text
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <ProjectClosingCta cta={cta} />

      <RelatedWorks artworks={related} />
    </main>
  );
}
