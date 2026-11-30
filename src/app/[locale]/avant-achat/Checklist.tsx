"use client";
import { useEffect, useState } from "react";

const GROUPS: { title: string; items: [string, string][] }[] = [
  { title: "Avant de vous déplacer", items: [
    ["Demandez une photo du permis de circulation (carte grise grise suisse)", "Vérifiez que le nom du détenteur correspond au vendeur, et le numéro de châssis (VIN) à celui de l'annonce."],
    ["Cherchez le code 178 sur le permis", "« Changement de détenteur interdit » : la voiture appartient souvent à une société de leasing. Exigez la levée écrite avant tout paiement."],
    ["Notez la date de la dernière expertise (MFK)", "Une MFK récente rassure. Une MFK proche (< 6 mois) est un argument de négociation."],
    ["Demandez l'historique d'entretien", "Carnet tamponné et factures. Pour les boîtes DSG, 4×4 Haldex et CVT, vérifiez les vidanges."],
    ["Méfiez-vous des prix trop bas", "Vendeur « à l'étranger », demande d'acompte, transporteur : ce sont des schémas d'arnaque classiques. Ne payez jamais à distance."],
  ]},
  { title: "Sur place, moteur froid", items: [
    ["Touchez le capot : le moteur doit être froid", "Un vendeur qui a « préchauffé » la voiture peut masquer un démarrage difficile ou des bruits de chaîne."],
    ["Démarrage : bruits, fumée, voyants", "Tous les voyants doivent s'allumer puis s'éteindre. Fumée bleue = huile, blanche persistante = liquide de refroidissement."],
    ["Niveaux et fuites", "Huile (couleur, niveau), liquide de refroidissement, traces sous la voiture."],
    ["Carrosserie et dessous de caisse", "Écarts de teinte et de joints (réparation), corrosion due au sel d'hiver, bas de caisse."],
    ["Pneus et freins", "Profondeur (≥ 3 mm conseillés), date DOT (< 6 ans), usure irrégulière = géométrie. Jeu de pneus hiver inclus ?"],
  ]},
  { title: "Essai routier (20 min minimum)", items: [
    ["Boîte de vitesses", "Automatique : passages doux, sans à-coups à basse vitesse (DSG/DCT). Manuelle : embrayage qui ne patine pas en 4e à bas régime."],
    ["Direction et freinage", "Ligne droite sans tirer, freinage sans vibrations ni bruit."],
    ["Bruits de train avant et suspensions", "Ralentisseurs et braquage complet à basse vitesse."],
    ["Climatisation, chauffage, électronique", "Tous les équipements : vitres, écran, caméras, sièges chauffants."],
    ["Hybride/électrique : santé de la batterie", "Demandez un rapport de santé (SOH) ou faites un diagnostic en garage. Électrique : batterie achetée ou louée ?"],
  ]},
  { title: "Avant de signer", items: [
    ["Inspection par un garage indépendant", "Pour CHF 150–250 environ, un pont élévateur révèle ce que vous ne verrez pas."],
    ["Contrat de vente écrit", "Prix, kilométrage, date, accidents connus, équipements inclus, clause de garantie ou exclusion (« vendu en l'état »)."],
    ["Paiement sécurisé", "Virement bancaire à la remise des clés et du permis, ou paiement au guichet. Évitez de grosses sommes en espèces."],
    ["Assurance avant immatriculation", "Votre assureur émet l'attestation d'assurance électronique nécessaire au service des automobiles (SAN, OCV, OCN…)."],
    ["Immatriculation et plaques", "Les plaques suisses suivent le détenteur, pas la voiture. Comptez quelques jours pour le changement de détenteur."],
  ]},
];

const KEY = "carwise-checklist-v1";

export function Checklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch {} }, []);
  const toggle = (k: string) => setDone((d) => { const n = { ...d, [k]: !d[k] }; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; });
  const total = GROUPS.reduce((s, g) => s + g.items.length, 0);
  const count = Object.values(done).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="sticky top-14 sm:top-16 z-10 -mx-4 bg-paper/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex justify-between text-sm font-semibold"><span>{count} / {total} vérifié{count > 1 ? "s" : ""}</span><button className="text-slate underline print:hidden" onClick={() => window.print()}>Imprimer</button></div>
        <div className="mt-2 h-1.5 rounded-full bg-mist"><div className="h-full rounded-full bg-signal transition-all" style={{ width: `${(count / total) * 100}%` }} /></div>
      </div>
      <div className="mt-6 space-y-8">
        {GROUPS.map((g, gi) => (
          <section key={g.title}>
            <h2 className="font-display text-xl font-bold"><span className="tnum text-signal">{gi + 1}.</span> {g.title}</h2>
            <ul className="mt-3 space-y-2">
              {g.items.map(([t, d]) => { const k = `${gi}-${t}`; return (
                <li key={k}>
                  <label className={`card flex cursor-pointer gap-3 p-4 transition-opacity ${done[k] ? "opacity-60" : ""}`}>
                    <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--signal)]" checked={!!done[k]} onChange={() => toggle(k)} />
                    <span><span className={`font-semibold ${done[k] ? "line-through" : ""}`}>{t}</span><span className="mt-0.5 block text-sm text-slate">{d}</span></span>
                  </label>
                </li>
              ); })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
