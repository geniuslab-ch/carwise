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
  const typicalKm = Math.min(200000, Math.max(5000, age * TYPICAL_KM_PER_YEAR)); // very old cars rarely exceed ~200k
  const mileage = km ?? typicalKm;
  const kmAdj = Math.min(1.15, Math.max(0.7, 1 - 0.04 * ((mileage - typicalKm) / 10000)));
  return Math.max(500, Math.round((base * kmAdj) / 100) * 100);
}

export function priceRange(v: Vehicle, year: number, km?: number): [number, number] {
  const p = estimatePrice(v, year, km);
  if (p < 4000) return [Math.max(500, round100(p * 0.8)), round100(p * 1.2)]; // old cars: condition varies a lot
  return [round500(p * 0.88), round500(p * 1.12)];
}

export function idealKmRange(v: Vehicle, year: number): [number, number] {
  const age = Math.max(1, NOW_YEAR - year);
  return [round5k(age * 7000), Math.min(v.kmCeiling, round5k(age * 16000))];
}

/**
 * Newest affordable year for a budget.
 * 1) recommended years at typical mileage; 2) for small budgets (< CHF 4’000) also older production
 * years and high-mileage examples, which is where a CHF 800–3’000 budget realistically lands.
 */
export function affordable(v: Vehicle, budget: number): { year: number; km?: number } | null {
  const [from, to] = v.recommendedYears;
  for (let y = to; y >= from; y--) if (estimatePrice(v, y) <= budget) return { year: y };
  if (budget >= 4000) return null;
  for (let y = to; y >= v.production[0]; y--) {
    if (estimatePrice(v, y) <= budget) return { year: y };
    const highKm = Math.min(v.kmCeiling, Math.max(150000, (NOW_YEAR - y) * 20000));
    if (estimatePrice(v, y, highKm) <= budget) return { year: y, km: highKm };
  }
  return null;
}

export function bestAffordableYear(v: Vehicle, budget: number): number | null {
  return affordable(v, budget)?.year ?? null;
}

const round500 = (n: number) => Math.round(n / 500) * 500;
const round100 = (n: number) => Math.round(n / 100) * 100;
const round5k = (n: number) => Math.round(n / 5000) * 5000;

/** Swiss number format: 12’345 */
export const num = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "’");
export const chf = (n: number) => "CHF " + num(n);
