import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySlug, vehicles } from "@/data/vehicles";
import { BODY_LABELS, FUEL_LABELS } from "@/lib/profile";
import { chf, idealKmRange, priceRange, num } from "@/lib/pricing";
import { CRITERIA } from "@/lib/scoring";
import { COST_LABELS } from "@/lib/costs";
import { neutralScore } from "@/lib/neutral";
import { Bar, CarSilhouette, Provenance, ScoreRing, Section } from "@/components/ui";

export function generateStaticParams() {
  return vehicles.map((v) => ({ locale: "fr", slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = bySlug(slug);
  if (!v) return {};
  return {
    title: `${v.make} ${v.model} d'occasion : quelles années, quel moteur, quel prix ?`,
    description: `${v.make} ${v.model} ${v.generation} : années recommandées ${v.recommendedYears[0]}–${v.recommendedYears[1]}, moteur conseillé (${v.engine}), versions à éviter, points à inspecter et prix estimés en CHF.`,
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const v = bySlug(slug);
  if (!v) notFound();
  const s = neutralScore(v);
  const years = Array.from({ length: v.recommendedYears[1] - v.recommendedYears[0] + 1 }, (_, i) => v.recommendedYears[1] - i);

  return (
    <>
      <Section className="pt-10 sm:pt-16">
        <Link href={`/${locale}/modeles`} className="text-sm text-slate hover:text-ink">← Tous les guides</Link>
        <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow">{BODY_LABELS[v.body]} · {FUEL_LABELS[v.fuel]} · {v.generation}</p>
            <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">{v.make} {v.model} d&apos;occasion</h1>
            <p className="mt-4 text-lg text-slate">Production {v.production[0]}–{v.production[1] >= 2026 ? "aujourd'hui" : v.production[1]}. Nous recommandons les millésimes <strong className="text-ink">{v.recommendedYears[0]}–{v.recommendedYears[1]}</strong> avec le <strong className="text-ink">{v.engine}</strong> ({v.gearbox}).</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${locale}/bonne-affaire?m=${v.slug}`} className="btn btn-primary">Évaluer une annonce de {v.model}</Link>
              <Link href={`/${locale}/comparer?a=${v.slug}`} className="btn btn-ghost">Comparer</Link>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-4"><ScoreRing score={s.overall} size={84} /><div><p className="font-semibold">Score CarWise de référence</p><p className="text-xs text-slate">Acheteur type : 15’000 km/an, usage mixte, pondération standard, millésime {s.year}.</p></div></div>
            <div className="mt-5 space-y-2.5">{CRITERIA.map((c) => <Bar key={c.key} label={c.short} value={s.scores[c.key]} />)}</div>
          </div>
        </div>
        <CarSilhouette body={v.body} className="mx-auto mt-10 h-28 text-ink-2" />
      </Section>

      <Section className="mt-10 grid gap-5 md:grid-cols-3">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Points forts</h2>
          <ul className="mt-3 space-y-2 text-sm">{v.strengths.map((x) => <li key={x} className="flex gap-2"><span className="text-signal">+</span>{x}</li>)}</ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">Faiblesses connues <Provenance kind="editorial" /></h2>
          <ul className="mt-3 space-y-2 text-sm">{v.weaknesses.map((x) => <li key={x} className="flex gap-2"><span className="text-amber">–</span>{x}</li>)}</ul>
          {v.avoid.length > 0 && (<><h3 className="mt-5 font-semibold text-rust">À éviter</h3><ul className="mt-2 space-y-2 text-sm">{v.avoid.map((x) => <li key={x} className="flex gap-2"><span className="text-rust">✕</span>{x}</li>)}</ul></>)}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold">À inspecter avant l&apos;achat</h2>
          <ul className="mt-3 space-y-2 text-sm">{v.inspect.map((x) => <li key={x} className="flex gap-2"><span>☐</span>{x}</li>)}</ul>
          <Link href={`/${locale}/avant-achat`} className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">Checklist complète →</Link>
        </div>
      </Section>

      <Section className="mt-10">
        <div className="card overflow-x-auto p-4 sm:p-6">
          <h2 className="font-display text-xl font-bold">Prix estimés par millésime <Provenance kind="estimation" /></h2>
          <p className="mt-1 text-sm text-slate">Calculés par notre modèle de dépréciation pour un kilométrage typique. Ce ne sont pas des prix d&apos;annonces : vérifiez toujours sur le marché.</p>
          <table className="mt-4 w-full text-[13px] sm:text-sm">
            <thead><tr className="text-left text-slate"><th className="py-2 font-medium">Année</th><th className="font-medium">Prix réaliste</th><th className="font-medium">Kilométrage idéal</th></tr></thead>
            <tbody className="tnum">
              {years.map((y) => { const [a, b] = priceRange(v, y); const [k1, k2] = idealKmRange(v, y); return (
                <tr key={y} className="border-t border-mist"><td className="py-2.5 font-semibold">{y}</td><td>{chf(a)} – {chf(b)}</td><td>{num(k1)} – {num(k2)} km</td></tr>
              ); })}
            </tbody>
          </table>
        </div>
      </Section>

      <Section className="mt-10">
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Coût annuel estimé ({s.year}, 15’000 km, usage mixte) <Provenance kind="estimation" /></h2>
          <div className="mt-4 grid gap-x-10 gap-y-2 text-sm sm:grid-cols-2">
            {(Object.keys(COST_LABELS) as (keyof typeof COST_LABELS)[]).map((k) => <div key={k} className="flex justify-between border-b border-mist py-1.5"><span className="text-slate">{COST_LABELS[k]}</span><span className="tnum">{chf(s.costs[k])}</span></div>)}
            <div className="flex justify-between py-1.5 font-semibold"><span>Total / an</span><span className="tnum">{chf(s.costs.total)} · {chf(s.costs.total / 12)}/mois</span></div>
          </div>
        </div>
      </Section>

      <Section className="mt-10">
        <div className="rounded-[1.5rem] bg-ink p-8 text-on-ink sm:flex sm:items-center sm:justify-between">
          <div><p className="font-display text-2xl font-bold">La {v.model} est-elle la meilleure option pour vous ?</p><p className="mt-1 opacity-70">Comparez-la à tout le marché selon votre budget et vos trajets.</p></div>
          <Link href={`/${locale}/conseiller`} className="btn btn-signal mt-5 sm:mt-0">Trouver ma voiture →</Link>
        </div>
      </Section>
    </>
  );
}
