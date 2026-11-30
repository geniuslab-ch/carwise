import type { Metadata } from "next";
import { CRITERIA, DEFAULT_WEIGHTS } from "@/lib/scoring";
import { ASSUMPTIONS } from "@/lib/costs";
import { DATA_VERSION, vehicles } from "@/data/vehicles";
import { PageHeader, Provenance, Section } from "@/components/ui";

export const metadata: Metadata = { title: "Méthodologie du CarWise Score", description: "Comment nous calculons le score sur 100, d'où viennent nos données et ce que nous ne ferons jamais." };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Méthodologie" title="Comment fonctionne le CarWise Score." intro="Une formule déterministe et publique. Mêmes réponses, même résultat. Aucune IA ne choisit votre voiture, et aucun partenaire ne peut influencer le classement." />
      <Section className="space-y-6">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">1. Filtres stricts</h2>
          <p className="mt-2 text-slate">Nous écartons d&apos;abord ce qui ne vous convient pas : nombre de places, carrosserie et motorisation choisies, 4×4 indispensable, boîte automatique exigée, et tout modèle dont même le millésime recommandé le plus ancien dépasse votre budget.</p>
        </div>
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">2. Six sous-scores de 0 à 100</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {CRITERIA.map((c) => (
              <div key={c.key} className="rounded-xl bg-paper p-4">
                <div className="flex justify-between"><span className="font-semibold">{c.label}</span><span className="tnum text-sm text-slate">{DEFAULT_WEIGHTS[c.key]}% par défaut</span></div>
                <p className="mt-1 text-sm text-slate">{c.help}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate">Chaque priorité que vous choisissez multiplie le poids des critères associés par 1,8, puis les poids sont ramenés à 100 %. Vous pouvez ensuite ajuster chaque poids à la main sur la page de résultats.</p>
        </div>
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">3. Le millésime le plus intelligent</h2>
          <p className="mt-2 text-slate">Pour chaque modèle, nous retenons l&apos;année la plus récente, dans les années recommandées, dont le prix estimé tient dans votre budget. Pour garder de la diversité, nous gardons au maximum deux modèles par marque dans le top 5.</p>
        </div>
        <div className="card p-6 sm:p-8" id="donnees">
          <h2 className="font-display text-2xl font-bold">4. Nos données, en toute transparence</h2>
          <ul className="mt-4 space-y-4">
            <li className="flex gap-3"><Provenance kind="verifie" /><span className="text-sm">Donnée contrôlée auprès d&apos;une source citée (rappels officiels, données sous licence). <strong>Dans la version actuelle ({DATA_VERSION}), aucune valeur numérique n&apos;a encore ce statut.</strong> Nous préférons le dire.</span></li>
            <li className="flex gap-3"><Provenance kind="estimation" /><span className="text-sm">Calculée par notre modèle : prix d&apos;occasion = prix neuf × 0,86 × (taux de conservation annuel du modèle + 0,02)<sup>âge−1</sup>, ajusté de ±4 % par 10’000 km d&apos;écart au kilométrage typique. Coûts : carburant CHF {ASSUMPTIONS.petrolPerL}/l, diesel CHF {ASSUMPTIONS.dieselPerL}/l, électricité CHF {ASSUMPTIONS.kwhHome}/kWh, vignette CHF {ASSUMPTIONS.vignette}.</span></li>
            <li className="flex gap-3"><Provenance kind="editorial" /><span className="text-sm">Jugement d&apos;expert basé sur des retours publiés : statistiques de pannes et d&apos;inspection, rappels constructeurs, retours de propriétaires et de garagistes. Fiabilité, taux de dépréciation et faiblesses connues entrent dans cette catégorie pour les {vehicles.length} modèles actuels.</span></li>
          </ul>
          <p className="mt-4 text-sm text-slate">Feuille de route : licences de données de valuation et de fiabilité, données de prix agrégées et anonymisées issues des analyses « Bonne affaire ? », retours d&apos;inspection de nos garages partenaires.</p>
        </div>
        <div className="rounded-[1.5rem] bg-ink p-8 text-on-ink" id="independance">
          <h2 className="font-display text-2xl font-bold">5. Indépendance</h2>
          <p className="mt-2 opacity-80">CarWise se finance par des rapports payants, des mises en relation avec des garages d&apos;inspection et des partenaires d&apos;assurance, avec votre consentement explicite. Ces partenaires ne voient jamais le classement avant vous et ne peuvent pas le modifier. Toute offre partenaire est signalée comme telle.</p>
        </div>
      </Section>
    </>
  );
}
