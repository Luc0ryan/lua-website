/**
 * Turns a Sanity image hotspot into a CSS `object-position`, so an
 * `object-cover` crop keeps the focal point the editor picked in Studio
 * instead of always cropping around the centre.
 */
export function hotspotPosition(image?: { hotspot?: object } | null): string | undefined {
  const h = image?.hotspot as { x?: number; y?: number } | undefined;
  if (typeof h?.x !== "number" || typeof h?.y !== "number") return undefined;
  return `${(h.x * 100).toFixed(1)}% ${(h.y * 100).toFixed(1)}%`;
}
