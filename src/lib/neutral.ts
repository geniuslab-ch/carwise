import type { Vehicle } from "@/data/vehicles";
import { DEFAULT_PROFILE } from "./profile";
import { DEFAULT_WEIGHTS, scoreVehicle } from "./scoring";
import { estimatePrice } from "./pricing";

/** Score of a model for a neutral reference buyer (15'000 km/yr, mixed roads, mid-range year). */
export function neutralScore(v: Vehicle) {
  const year = Math.round((v.recommendedYears[0] + v.recommendedYears[1]) / 2);
  const budget = Math.max(15000, estimatePrice(v, year) * 1.1);
  return scoreVehicle(v, { ...DEFAULT_PROFILE, budget, priorities: [] }, year, DEFAULT_WEIGHTS);
}
