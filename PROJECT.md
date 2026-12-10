# LUA Website — Project Reference

**Looking Up Arts** — large-scale interactive public art non-profit.
Stack: Next.js 16 (App Router) · React 19 · Sanity 5 · Tailwind 4 · TypeScript · Stripe · HubSpot · Mapbox

Setup and env vars: see `README.md` and `.env.example`. Design conventions (cards, gallery, hover): see `AGENTS.md`.

---

## Routes

```
app/
├── layout.tsx                 Root: fonts, default metadata + OG image, siteSettings (title case)
├── globals.css                Tailwind @theme + CSS variables (no tailwind.config)
├── robots.ts · sitemap.ts     sitemap includes every project slug, refreshes with Sanity
├── error.tsx · not-found.tsx
├── (main)/
│   ├── layout.tsx             SiteNav + Footer + BackToTop
│   ├── page.tsx               Home: HeroFull → Editorial → CommissionHome → TouringHome
│   ├── projects/              Index: ArtworksGallery (filters/search) → ArtworkGrid (buildRows)
│   │   └── [slug]/            Project page: facts, sections, gallery (buildGalleryRows),
│   │                          tour history, related works, closing CTA (projectCta)
│   ├── commission/            Commission landing (sections/commission/*)
│   ├── about/                 Mission, story, team (hardcoded TEAM), chronology
│   ├── map/                   MapExplorer (Mapbox) — /map/demo is gated by MAP_DEMO
│   ├── donate/                DonateClient → /api/stripe/* ; thank-you/
│   ├── contact/               ContactForm (HubSpot), prefilled via ?title=&intent=
│   └── design/                Internal UI reference — 404 in production
├── api/stripe/checkout        One-time donation (Checkout, mode=payment)
├── api/stripe/subscription    Monthly donation (Checkout, mode=subscription)
└── studio/[[...tool]]/        Sanity Studio at /studio
```

Shared components live in `app/components/` (`ArtworkCard`, `HeroCycler`, `HomeNav`/`NavOverlay`/`SiteNav`, `Footer`, `ProjectMap`, `MapExplorer`, `ui/*` primitives, `sections/*`).

---

## Data layer (`sanity/lib/`)

- `client.ts` — always fetch via `sanityFetch(query, params, revalidate = 60)`, never `client.fetch` directly.
- `queries.ts` — all GROQ. Homepage sections read references from the `homepage` singleton; project page uses `getArtworkBySlug` (wrapped in `cache()` for metadata + render).
- `image.ts` — `urlFor()`; never hardcode `.width()/.height()`, let `sizes` drive resolution.
- `lib/projectSubtitle.ts` — card/hero/page subtitle. `lib/hotspot.ts` — Sanity hotspot → `object-position`.

## Sanity schemas (`sanity/schemas/`)

| Type | Purpose |
|---|---|
| `project` | title, slug (auto), year, image, placement (`touring` · `permanent` · `exhibition`), city, page content (description, footprint, typology, status, quote, sections, gallery, crew, press), filters (materials, interactive) |
| `location` | A stop for a project: venueName, city, year, geopoint, locationState (`current` · `past`). Drives /map and tour history |
| `homepage` | Singleton: heroProjects, touringProjects, commissionProjects (references) |
| `siteSettings` | Singleton: uppercaseTitles |

Custom Studio publish actions are in `sanity/actions/documentActions.tsx` (required slug, location auto-swap, add location, resolve to permanent).

---

## Design tokens (`app/globals.css`)

| Variable | Value |
|---|---|
| `--bg` | `#FFFFFF` |
| `--fg` | `#1C1410` |
| `--pink` / `--lua-pink` | `#DC738F` / `#C91F6E` |
| `--pink-fill` | `#fdf1f5` |
| `--purple-commission` | `#7E22CE` |
| `--gray-label` / `--text-muted` | `#888` / `#6d6d6d` |
| `--footer-bg` | `#F5F3F0` |
| `--gutter` | `clamp(24px, 4vw, 64px)` |

Fonts (`next/font/google`): DM Sans → `font-sans`, Archivo → `font-heading`, Archivo Narrow → footer wordmark only.

---

## Integrations

- **Stripe** — `lib/stripe.ts`; return URLs always from `SITE_URL`, never request headers. $1–$50k limits.
- **HubSpot** — Contact form and footer newsletter post directly to the Forms API (separate form IDs).
- **Maps** — Mapbox renders `/map`; the Google Maps key only powers the Studio location picker.
- **Campaign banner** — `config/campaign.ts`, shown on /donate when enabled and not expired.
