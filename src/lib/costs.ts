import type { Vehicle } from "@/data/vehicles";
import { NOW_YEAR } from "./pricing";

export type Roads = "ville" | "mixte" | "autoroute";

/**
 * Swiss running-cost assumptions (CHF). All are ESTIMATES, editable in one place.
 * Sources to validate against: TCS cost calculator, cantonal road-traffic offices (tax), insurer quotes.
 */
export const ASSUMPTIONS = {
  petrolPerL: 1.85,
  dieselPerL: 1.95,
  kwhHome: 0.3,
  kwhPublic: 0.55,
  vignette: 40,
  mfkReservePerYear: 40, // MFK/expertise every 2–3 years after the first at 4 years, plus admin
  insuranceByGroup: { 1: 850, 2: 1150, 3: 1650 } as Record<1 | 2 | 3, number>, // driver 30+ y/o, average bonus
  taxByBand: { 1: 250, 2: 420, 3: 650 } as Record<1 | 2 | 3, number>, // indicative Romandie average
  evTaxFactor: 0.5, // many cantons reduce EV tax — varies strongly
};

const cityShare: Record<Roads, number> = { ville: 0.7, mixte: 0.45, autoroute: 0.15 };

export interface CostInput {
  vehicle: Vehicle;
  year: number;
  price: number;
  kmPerYear: number;
  roads: Roads;
  homeCharging?: boolean;
}

export interface CostBreakdown {
  depreciation: number;
  energy: number;
  insurance: number;
  tax: number;
  maintenance: number;
  repairs: number;
  fixed: number;
  total: number;
}

export function annualCosts({ vehicle: v, year, price, kmPerYear, roads, homeCharging = true }: CostInput): CostBreakdown {
  const age = Math.max(0, NOW_YEAR - year);
  const share = cityShare[roads];
  const per100 = v.consumption.city * share + v.consumption.highway * (1 - share);

  let unit: number;
  if (v.fuel === "electrique") unit = homeCharging ? ASSUMPTIONS.kwhHome * 0.8 + ASSUMPTIONS.kwhPublic * 0.2 : ASSUMPTIONS.kwhPublic * 0.8 + ASSUMPTIONS.kwhHome * 0.2;
  else if (v.fuel === "diesel") unit = ASSUMPTIONS.dieselPerL;
  else unit = ASSUMPTIONS.petrolPerL;

  const energy = (kmPerYear / 100) * per100 * unit;
  const depreciation = price * (1 - v.retention);
  const insAgeFactor = age <= 4 ? 1.3 : age <= 8 ? 1.0 : 0.8; // full casco when young, partial later
  const insurance = ASSUMPTIONS.insuranceByGroup[v.insuranceGroup] * insAgeFactor;
  const tax = ASSUMPTIONS.taxByBand[v.taxBand] * (v.fuel === "electrique" ? ASSUMPTIONS.evTaxFactor : 1);
  const maintenance = v.maintenanceCHF * (age > 6 ? 1.15 : 1) * (0.7 + 0.3 * (kmPerYear / 15000));
  const repairs = (100 - v.reliability) * 22 * (1 + Math.max(0, age - 5) * 0.12) * (0.6 + 0.4 * (kmPerYear / 15000));
  const fixed = ASSUMPTIONS.vignette + ASSUMPTIONS.mfkReservePerYear;

  const parts = { depreciation, energy, insurance, tax, maintenance, repairs, fixed };
  const rounded = Object.fromEntries(Object.entries(parts).map(([k, n]) => [k, Math.round(n)])) as Omit<CostBreakdown, "total">;
  return { ...rounded, total: Object.values(rounded).reduce((a, b) => a + b, 0) };
}

/** Multi-year total cost of ownership. Depreciation compounds on the declining value. */
export function ownershipCost(input: CostInput, years: number) {
  let value = input.price;
  const rows: CostBreakdown[] = [];
  for (let i = 0; i < years; i++) {
    const c = annualCosts({ ...input, year: input.year - i, price: value });
    rows.push(c);
    value -= c.depreciation;
  }
  const sum = (k: keyof CostBreakdown) => rows.reduce((a, r) => a + r[k], 0);
  const totals: CostBreakdown = {
    depreciation: sum("depreciation"), energy: sum("energy"), insurance: sum("insurance"), tax: sum("tax"),
    maintenance: sum("maintenance"), repairs: sum("repairs"), fixed: sum("fixed"), total: sum("total"),
  };
  return { totals, resaleValue: Math.round(value), perMonth: Math.round(totals.total / (years * 12)), perKm: totals.total / (years * input.kmPerYear) };
}

export const COST_LABELS: Record<Exclude<keyof CostBreakdown, "total">, string> = {
  depreciation: "Dépréciation",
  energy: "Carburant / énergie",
  insurance: "Assurance",
  tax: "Impôt cantonal",
  maintenance: "Entretien",
  repairs: "Réserve réparations",
  fixed: "Vignette & MFK",
};
