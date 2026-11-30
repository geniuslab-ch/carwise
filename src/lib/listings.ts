import { num } from "@/lib/pricing";
import type { Vehicle } from "@/data/vehicles";

/**
 * Outbound listing search. We NEVER fabricate listings and we do NOT scrape marketplaces:
 * we send the user to the marketplace's own search page, pre-filtered.
 *
 * AutoScout24.ch deep-link format verified on 2026-11-30 in a browser:
 *   /fr/s/mo-{modelKey}/mk-{makeKey}?firstRegistrationYearFrom=YYYY&priceTo=NNNN
 * Model keys are stored per vehicle (vehicles.ts → as24). Add affiliate/partner tracking
 * parameters here once an agreement is signed.
 */
export interface ListingTarget { name: string; url: string; filters: string }

export function listingTargets(v: Vehicle, yearFrom: number, maxPrice: number): ListingTarget[] {
  const q = new URLSearchParams({ firstRegistrationYearFrom: String(yearFrom), priceTo: String(Math.round(maxPrice)) });
  return [
    {
      name: "AutoScout24",
      url: `https://www.autoscout24.ch/fr/s/mo-${encodeURIComponent(v.as24.model)}/mk-${encodeURIComponent(v.as24.make)}?${q}`,
      filters: `${v.make} ${v.model} · dès ${yearFrom} · max CHF ${num(maxPrice)}`,
    },
  ];
}
