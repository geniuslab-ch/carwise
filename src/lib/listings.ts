import { num } from "@/lib/pricing";
import type { Vehicle } from "@/data/vehicles";

/**
 * Outbound listing search. We NEVER fabricate listings, and we do not scrape marketplaces.
 *
 * AutoScout24.ch has no public listing API and its terms prohibit scraping. Its deep-link query format
 * could not be verified (the site blocks automated access), so the MVP sends users to the marketplace
 * home with the exact filters to apply shown next to the button. When a partnership or affiliate
 * agreement is signed, replace `buildUrl` with the partner's documented deep-link and tracking format.
 */
export interface ListingTarget { name: string; url: string; filters: string }

export function listingTargets(v: Vehicle, yearFrom: number, maxPrice: number): ListingTarget[] {
  const filters = `${v.as24.make} · ${v.as24.model} · dès ${yearFrom} · max CHF ${num(maxPrice)}`;
  return [
    { name: "AutoScout24", url: "https://www.autoscout24.ch/fr", filters },
  ];
}
