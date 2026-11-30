import type { Vehicle } from "@/data/vehicles";

/** Reference year for all age computations. */
export const NOW_YEAR = 2026;
export const TYPICAL_KM_PER_YEAR = 14000;

/**
 * Transparent depreciation model — an ESTIMATE, not a market quote.
 * value = newPrice × 0.86 (first year) × (retention + 0.02)^(age-1) × mileage adjustment
 * (the +0.02 reflects the comparatively firm Swiss used-car market; TCO depreciation uses `retention` directly, conservatively)
 * Mileage adjustment: ±4% per 10 000 km vs. typical mileage, clamped to [0.70, 1.15].
 * To be replaced by licensed valuation data (e.g. Eurotax) or our own deal-check observations.
 */
export function estimatePrice(v: Vehicle, year: number, km?: number): number {
  const age = Math.max(0, NOW_YEAR - year);
  const base = age === 0 ? v.newPriceCHF * 0.92 : v.newPriceCHF * 0.86 * Math.pow(Math.min(0.93, v.retention + 0.02), age - 1);
  const typicalKm = Math.max(5000, age * TYPICAL_KM_PER_YEAR);
  const mileage = km ?? typicalKm;
  const kmAdj = Math.min(1.15, Math.max(0.7, 1 - 0.04 * ((mileage - typicalKm) / 10000)));
  return Math.max(2500, Math.round((base * kmAdj) / 100) * 100);
}

export function priceRange(v: Vehicle, year: number, km?: number): [number, number] {
  const p = estimatePrice(v, year, km);
  return [round500(p * 0.88), round500(p * 1.12)];
}

export function idealKmRange(v: Vehicle, year: number): [number, number] {
  const age = Math.max(1, NOW_YEAR - year);
  return [round5k(age * 7000), Math.min(v.kmCeiling, round5k(age * 16000))];
}

/** Newest recommended year whose estimated price (typical km) fits the budget. */
export function bestAffordableYear(v: Vehicle, budget: number): number | null {
  const [from, to] = v.recommendedYears;
  for (let y = to; y >= from; y--) {
    if (estimatePrice(v, y) <= budget) return y;
  }
  return null;
}

const round500 = (n: number) => Math.round(n / 500) * 500;
const round5k = (n: number) => Math.round(n / 5000) * 5000;

/** Swiss number format: 12’345 */
export const num = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "’");
export const chf = (n: number) => "CHF " + num(n);
