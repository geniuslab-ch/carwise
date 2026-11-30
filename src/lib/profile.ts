import type { BodyType, Fuel } from "@/data/vehicles";
import type { Roads } from "./costs";

export type Priority = "fiabilite" | "couts" | "prix" | "revente" | "performance" | "confort" | "espace";
export type Usage = "pendulaire" | "famille" | "montagne" | "premiere" | "loisirs";

export interface Profile {
  budget: number;
  bodies: BodyType[]; // empty = any
  usage: Usage;
  kmPerYear: number;
  roads: Roads;
  fuels: Fuel[]; // empty = any
  homeCharging: boolean;
  seats: number; // minimum seats needed
  awd: "requis" | "apprecie" | "non";
  gearbox: "auto" | "indifferent";
  priorities: Priority[];
}

export const DEFAULT_PROFILE: Profile = {
  budget: 20000,
  bodies: [],
  usage: "pendulaire",
  kmPerYear: 15000,
  roads: "mixte",
  fuels: [],
  homeCharging: false,
  seats: 5,
  awd: "non",
  gearbox: "indifferent",
  priorities: ["fiabilite", "couts"],
};

/** Profile <-> URLSearchParams, so results are shareable and SEO/analytics friendly. No personal data. */
export function profileToQuery(p: Profile): string {
  const q = new URLSearchParams({
    b: String(p.budget), u: p.usage, km: String(p.kmPerYear), r: p.roads, s: String(p.seats),
    a: p.awd, g: p.gearbox, hc: p.homeCharging ? "1" : "0",
  });
  if (p.bodies.length) q.set("c", p.bodies.join(","));
  if (p.fuels.length) q.set("f", p.fuels.join(","));
  if (p.priorities.length) q.set("p", p.priorities.join(","));
  return q.toString();
}

export function profileFromQuery(q: Record<string, string | string[] | undefined>): Profile {
  const g = (k: string) => (Array.isArray(q[k]) ? q[k]![0] : (q[k] as string | undefined));
  const list = <T,>(k: string) => (g(k) ? (g(k)!.split(",").filter(Boolean) as T[]) : []);
  const num = (k: string, d: number) => (g(k) && !isNaN(Number(g(k))) ? Number(g(k)) : d);
  return {
    budget: num("b", DEFAULT_PROFILE.budget),
    bodies: list<BodyType>("c"),
    usage: (g("u") as Usage) ?? DEFAULT_PROFILE.usage,
    kmPerYear: num("km", DEFAULT_PROFILE.kmPerYear),
    roads: (g("r") as Roads) ?? DEFAULT_PROFILE.roads,
    fuels: list<Fuel>("f"),
    homeCharging: g("hc") === "1",
    seats: num("s", 5),
    awd: (g("a") as Profile["awd"]) ?? "non",
    gearbox: (g("g") as Profile["gearbox"]) ?? "indifferent",
    priorities: list<Priority>("p"),
  };
}

export const BODY_LABELS: Record<BodyType, string> = {
  citadine: "Citadine", compacte: "Compacte", break: "Break", berline: "Berline", suv: "SUV", monospace: "Monospace / 7 places",
};
export const FUEL_LABELS: Record<Fuel, string> = {
  essence: "Essence", diesel: "Diesel", hybride: "Hybride", electrique: "Électrique",
};
export const PRIORITY_LABELS: Record<Priority, string> = {
  fiabilite: "Fiabilité", couts: "Coûts d'usage bas", prix: "Meilleur rapport qualité/prix", revente: "Valeur de revente",
  performance: "Plaisir de conduite", confort: "Confort", espace: "Espace",
};
export const USAGE_LABELS: Record<Usage, string> = {
  pendulaire: "Trajets quotidiens / travail", famille: "Voiture familiale", montagne: "Montagne & hiver",
  premiere: "Première voiture", loisirs: "Loisirs & week-ends",
};
