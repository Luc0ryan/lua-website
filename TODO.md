# TODO

## Near launch
- [ ] Add webhooks to track where potential LUA clients end up landing on "Contact Us" from — i.e. which page/section they came from before converting.
- [ ] About page: replace placeholder "How we started" copy and the CHRONOLOGY rows
- [ ] Donate FAQ: Sri to confirm the IRS legal name (`donate/faqs.tsx`)
- [ ] Create the HubSpot newsletter form and set `NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_ID`
- [ ] Wire donation analytics (`trackEvent` in `DonateClient.tsx`) once an analytics tool is chosen
- [ ] Refresh or clear the stale 2025 campaign in `config/campaign.ts`
- [ ] Re-export oversized images in `public/images` (`commission/value-1.png` 21 MB, `about/hero.jpg` 15 MB)
- [ ] Confirm Stripe donor email receipts are on (no webhook records donations on our side)

## Map handoff (after client sign-off on `/map/demo`)
- [ ] Create the client's own Google account/Cloud project (use their email), enable billing, and generate a new Maps API key.
- [ ] Restrict that key: HTTP referrers = Studio origin (`https://<domain>/studio/*`) + `http://localhost:3000/*`; APIs = Maps JavaScript, Places, Geocoding only.
- [ ] Swap `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local` and the Vercel env vars; then delete/disable the old key in the original Cloud project.
- [ ] Geocode real `location` docs in Studio (pin each one) so `/map` shows real data. Until then, `defined(geopoint)` hides them.
- [ ] Delete the demo: `app/(main)/map/demo/` and unset `MAP_DEMO` on Vercel.
