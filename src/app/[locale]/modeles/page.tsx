import type { Metadata } from "next";
import Link from "next/link";
import { vehicles } from "@/data/vehicles";
import { BODY_LABELS, FUEL_LABELS } from "@/lib/profile";
import { estimatePrice, chf } from "@/lib/pricing";
import { CarSilhouette, PageHeader, Section } from "@/components/ui";
import { neutralScore } from "@/lib/neutral";

export const metadata: Metadata = {
  title: "Guides des voitures d'occasion : années, moteurs à éviter, prix",
  description: "Pour chaque modèle : les bonnes années, la motorisation à choisir, celle à fuir, les points à inspecter et le prix réaliste en CHF.",
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const list = vehicles.map((v) => ({ v, s: neutralScore(v) })).sort((a, b) => b.s.overall - a.s.overall);
  return (
    <>
      <PageHeader eyebrow="Guides modèles" title="Quel modèle, quelles années, quel moteur ?" intro={`${vehicles.length} modèles populaires du marché suisse de l'occasion, analysés avec la même méthode transparente.`} />
      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(({ v, s }) => (
            <Link key={v.slug} href={`/${locale}/modeles/${v.slug}`} className="card group p-5 transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate">{BODY_LABELS[v.body]} · {FUEL_LABELS[v.fuel]}</p>
                  <h2 className="font-display mt-1 text-xl font-bold">{v.make} {v.model}</h2>
                  <p className="text-sm text-slate">{v.generation} · {v.recommendedYears[0]}–{v.recommendedYears[1]}</p>
                </div>
                <span className="font-display tnum rounded-full bg-paper px-2.5 py-1 text-sm font-bold">{s.overall}</span>
              </div>
              <CarSilhouette body={v.body} className="my-3 h-14 text-ink-2" />
              <p className="text-sm">dès <strong className="tnum">{chf(estimatePrice(v, v.recommendedYears[0]))}</strong> <span className="text-slate">(estimation)</span></p>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
