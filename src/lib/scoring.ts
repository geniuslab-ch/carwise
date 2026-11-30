/**
 * CarWise Score — deterministic, transparent recommendation engine.
 * No LLM is involved in ranking. Same inputs → same output. Every sub-score is explainable.
 */
import { vehicles, type Vehicle } from "@/data/vehicles";
import { annualCosts, type CostBreakdown } from "./costs";
import { affordable, estimatePrice, idealKmRange, NOW_YEAR, priceRange, num } from "./pricing";
import type { Profile, Priority } from "./profile";

export type Criterion = "reliability" | "tco" | "value" | "resale" | "maintenance" | "fit";

export const CRITERIA: { key: Criterion; label: string; short: string; help: string }[] = [
  { key: "reliability", label: "Fiabilité", short: "Fiabilité", help: "Fiabilité du modèle et du moteur recommandé, ajustée à l'âge du véhicule." },
  { key: "tco", label: "Coût total de possession", short: "Coût total", help: "Dépréciation, énergie, assurance, impôt, entretien et réparations pour votre kilométrage." },
  { key: "value", label: "Rapport prix / valeur", short: "Prix/valeur", help: "Quel âge de véhicule votre budget permet, et la marge qu'il vous laisse." },
  { key: "resale", label: "Dépréciation & revente", short: "Revente", help: "Vitesse à laquelle le modèle perd sa valeur sur le marché suisse." },
  { key: "maintenance", label: "Entretien & réparations", short: "Entretien", help: "Coût annuel d'entretien et risque de réparations coûteuses." },
  { key: "fit", label: "Adéquation à vos besoins", short: "Adéquation", help: "Carrosserie, places, 4×4, boîte, carburant et usage routier." },
];

export const DEFAULT_WEIGHTS: Record<Criterion, number> = {
  reliability: 25, tco: 20, value: 20, resale: 15, maintenance: 10, fit: 10,
};

const PRIORITY_TO_CRITERIA: Record<Priority, Criterion[]> = {
  fiabilite: ["reliability"], couts: ["tco", "maintenance"], prix: ["value"], revente: ["resale"],
  performance: ["fit"], confort: ["fit"], espace: ["fit"],
};

/** Each chosen priority boosts its criteria ×1.8, then weights are renormalised to 100. */
export function weightsFor(priorities: Priority[]): Record<Criterion, number> {
  const w = { ...DEFAULT_WEIGHTS };
  for (const p of priorities) for (const c of PRIORITY_TO_CRITERIA[p]) w[c] *= 1.8;
  return normalise(w);
}

export function normalise(w: Record<Criterion, number>): Record<Criterion, number> {
  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1;
  const out = {} as Record<Criterion, number>;
  for (const k of Object.keys(w) as Criterion[]) out[k] = Math.round((w[k] / total) * 1000) / 10;
  return out;
}

export interface Recommendation {
  vehicle: Vehicle;
  year: number;
  yearRange: [number, number];
  price: number;
  priceRange: [number, number];
  kmRange: [number, number];
  costs: CostBreakdown;
  scores: Record<Criterion, number>;
  overall: number;
  reasons: string[];
  cautions: string[];
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

/** Hard filters: things that make a car simply wrong for the user. */
export function isEligible(v: Vehicle, p: Profile): boolean {
  if (v.seats < p.seats) return false;
  if (p.fuels.length && !p.fuels.includes(v.fuel)) return false;
  if (p.bodies.length && !p.bodies.includes(v.body)) return false;
  if (p.awd === "requis" && v.awd === "non") return false;
  if (p.gearbox === "auto" && v.automatic === "non") return false;
  return affordable(v, p.budget) !== null;
}

export function scoreVehicle(v: Vehicle, p: Profile, year: number, weights: Record<Criterion, number>, km?: number): Recommendation {
  const age = NOW_YEAR - year;
  const price = estimatePrice(v, year, km);
  const costs = annualCosts({ vehicle: v, year, price, kmPerYear: p.kmPerYear, roads: p.roads, homeCharging: p.homeCharging });

  // 1. Reliability — editorial model reliability, eroded beyond 8 years and for high-km usage.
  const reliability = clamp(v.reliability - Math.max(0, age - 8) * 1.5 - (p.kmPerYear > 25000 && v.kmCeiling < 230000 ? 4 : 0));

  // 2. Total cost of ownership — relative to a baseline for this user's km and budget class.
  const baseline = 1500 + 0.13 * p.kmPerYear + 0.1 * p.budget;
  const lo = 0.6 * baseline, hi = 1.8 * baseline;
  const tco = clamp(100 - (100 * (costs.total - lo)) / (hi - lo));

  // 3. Value — how young a car the budget buys, plus leftover budget.
  const leftover = Math.max(0, (p.budget - price) / p.budget);
  // Steep penalty for the first 8 years, gentler after: for a CHF 1’000 budget, a 2008 car is the norm, not a flaw.
  const value = clamp(100 - Math.min(age, 8) * 6 - Math.max(0, age - 8) * 2 + leftover * 25);

  // 4. Resale — yearly retention 0.80 → 20 pts, 0.90 → 100 pts.
  const resale = clamp(20 + ((v.retention - 0.8) / 0.1) * 80);

  // 5. Maintenance — servicing + repair reserve per year.
  const maintenance = clamp(100 - (costs.maintenance + costs.repairs - 300) / 15);

  // 6. Fit — usage, roads, family, priorities.
  let fit = 65;
  const fitNotes: string[] = [];
  if (p.bodies.includes(v.body)) fit += 10;
  if (p.awd === "apprecie" && v.awd !== "non") { fit += 8; fitNotes.push("4×4 disponible, apprécié pour l'hiver suisse"); }
  if (p.awd === "requis" && v.awd !== "non") fitNotes.push(v.awd === "oui" ? "4×4 de série" : "4×4 disponible (vérifier la version)");
  if (p.usage === "montagne" && v.awd === "oui") fit += 8;
  if (p.usage === "montagne" && v.awd === "non") { fit -= 10; fitNotes.push("Pas de 4×4 : prévoir de bons pneus hiver pour la montagne"); }
  if (v.body === "citadine" && p.roads === "autoroute" && p.kmPerYear >= 20000) { fit -= 15; fitNotes.push("Citadine peu adaptée à de longs trajets autoroutiers (bruit, confort)"); }
  if (v.fuel === "hybride" && p.roads !== "autoroute") { fit += 10; fitNotes.push("Hybride : idéal pour vos trajets urbains et mixtes"); }
  if (v.fuel === "diesel") {
    if (p.kmPerYear >= 20000 && p.roads !== "ville") { fit += 10; fitNotes.push("Diesel pertinent pour votre gros kilométrage sur route"); }
    if (p.kmPerYear < 12000 || p.roads === "ville") { fit -= 20; fitNotes.push("Diesel peu adapté aux petits trajets (filtre à particules)"); }
  }
  if (v.fuel === "electrique") {
    if (p.homeCharging) { fit += 12; fitNotes.push("Électrique + recharge à domicile : coût au km imbattable"); }
    else { fit -= 25; fitNotes.push("Sans recharge à domicile, l'électrique devient contraignant et plus cher"); }
  }
  if (p.usage === "famille" || p.seats >= 5) fit += Math.min(10, (v.bootL - 300) / 30);
  if (p.usage === "premiere" && v.insuranceGroup === 1) { fit += 8; fitNotes.push("Assurance accessible pour un jeune conducteur"); }
  if (p.priorities.includes("performance")) fit += (v.fun - 3) * 6;
  if (p.priorities.includes("confort")) fit += (v.comfort - 3) * 6;
  if (p.priorities.includes("espace")) fit += Math.min(12, (v.bootL - 350) / 25);
  if (p.gearbox === "auto" && v.automatic === "oui") fit += 5;
  fit = clamp(fit);

  const scores = {
    reliability: Math.round(reliability), tco: Math.round(tco), value: Math.round(value),
    resale: Math.round(resale), maintenance: Math.round(maintenance), fit: Math.round(fit),
  };
  const overall = Math.round((Object.keys(scores) as Criterion[]).reduce((a, k) => a + scores[k] * weights[k], 0) / 100);

  // Explanations: derived from the sub-scores, never free-form invention.
  const reasons: string[] = [];
  if (scores.reliability >= 85) reasons.push(`Fiabilité parmi les meilleures du marché (${scores.reliability}/100) avec le ${v.engine}.`);
  if (scores.tco >= 70) reasons.push(`Coût total estimé à ${Math.round(costs.total / 12)} CHF/mois pour ${num(p.kmPerYear)} km/an : nettement sous la moyenne de votre budget.`);
  if (scores.value >= 70) reasons.push(`Votre budget permet un exemplaire de ${year} (${age} ans) ${leftover > 0.1 ? `et laisse environ ${Math.round(leftover * 100)}% de marge pour l'entretien` : "dans de bonnes conditions"}.`);
  if (scores.resale >= 75) reasons.push("Tient très bien sa valeur : vous récupérerez plus à la revente.");
  const isCaution = (n: string) => /peu adapt|contraignant|Pas de 4×4/.test(n);
  reasons.push(...fitNotes.filter((n) => !isCaution(n)));
  if (reasons.length < 2) reasons.push(v.strengths[0]);

  const cautions = [...fitNotes.filter(isCaution), ...v.weaknesses.slice(0, 2)];
  if (km) cautions.unshift(`À ce budget : exemplaire à fort kilométrage (≈ ${num(km)} km). L'état réel compte plus que le modèle.`);
  if (v.avoid.length) cautions.push(`À éviter : ${v.avoid[0]}`);

  return {
    vehicle: v, year, yearRange: [Math.max(v.recommendedYears[0], year - 2), year], price,
    priceRange: priceRange(v, year, km), kmRange: km ? [Math.round(km * 0.8 / 5000) * 5000, km] : idealKmRange(v, year), costs, scores, overall,
    reasons: reasons.slice(0, 4), cautions: cautions.slice(0, 4),
  };
}

/** Top-N with a diversity rule: max 2 cars from the same make. */
export function recommend(p: Profile, weights = weightsFor(p.priorities), n = 5) {
  const eligible = vehicles.filter((v) => isEligible(v, p));
  const scored = eligible
    .map((v) => { const a = affordable(v, p.budget)!; return scoreVehicle(v, p, a.year, weights, a.km); })
    .sort((a, b) => b.overall - a.overall);
  const out: Recommendation[] = [];
  const perMake: Record<string, number> = {};
  for (const r of scored) {
    if ((perMake[r.vehicle.make] ?? 0) >= 2) continue;
    perMake[r.vehicle.make] = (perMake[r.vehicle.make] ?? 0) + 1;
    out.push(r);
    if (out.length === n) break;
  }
  return { results: out, eligibleCount: eligible.length, totalCount: vehicles.length };
}

export function scoreColor(s: number) {
  if (s >= 80) return "var(--signal)";
  if (s >= 65) return "var(--signal-2)";
  if (s >= 50) return "var(--amber)";
  return "var(--rust)";
}
