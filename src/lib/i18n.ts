/**
 * Locale architecture. Romandie (fr) launches first; de/it routes exist and show a waitlist
 * until their dictionaries and localized slugs are delivered (see docs/STRATEGY.md §4).
 */
export const LOCALES = ["fr", "de", "it"] as const;
export type Locale = (typeof LOCALES)[number];
export const LIVE_LOCALES: Locale[] = ["fr"];
export const DEFAULT_LOCALE: Locale = "fr";

export const isLocale = (l: string): l is Locale => (LOCALES as readonly string[]).includes(l);

/** Path helper so internal links stay locale-aware when DE/IT go live. */
export const href = (locale: string, path = "") => `/${locale}${path ? (path.startsWith("/") ? path : "/" + path) : ""}`;

export const NAV = [
  { path: "/conseiller", label: "Trouver ma voiture" },
  { path: "/bonne-affaire", label: "Bonne affaire ?" },
  { path: "/comparer", label: "Comparer" },
  { path: "/cout-total", label: "Coût total" },
  { path: "/modeles", label: "Guides modèles" },
  { path: "/tarifs", label: "Tarifs" },
];

export const COMING_SOON: Record<Exclude<Locale, "fr">, { title: string; body: string; cta: string }> = {
  de: { title: "CarWise kommt bald in die Deutschschweiz", body: "Wir starten in der Romandie. Tragen Sie sich ein, um beim Start informiert zu werden.", cta: "Zur französischen Version" },
  it: { title: "CarWise arriva presto in Ticino", body: "Partiamo dalla Svizzera romanda. Iscriviti per essere avvisato al lancio.", cta: "Vai alla versione francese" },
};
