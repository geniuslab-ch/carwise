"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CRITERIA, normalise, recommend, weightsFor, type Criterion, type Recommendation } from "@/lib/scoring";
import { BODY_LABELS, FUEL_LABELS, PRIORITY_LABELS, USAGE_LABELS, type Profile } from "@/lib/profile";
import { chf, num } from "@/lib/pricing";
import { COST_LABELS } from "@/lib/costs";
import { listingTargets } from "@/lib/listings";
import { Bar, CarSilhouette, Provenance, ScoreRing } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";
import { CheckoutButton } from "@/components/CheckoutButton";

export function Results({ profile, locale }: { profile: Profile; locale: string }) {
  const [weights, setWeights] = useState(() => weightsFor(profile.priorities));
  const [showWeights, setShowWeights] = useState(false);
  const { results, eligibleCount, totalCount } = useMemo(() => recommend(profile, weights), [profile, weights]);
  // Small budgets: if few matches, show the closest options a little above budget — clearly labelled, never mixed in.
  const stretchBudget = Math.max(1500, Math.round((profile.budget * 1.8) / 100) * 100);
  const stretch = useMemo(() => {
    if (profile.budget >= 3000 || results.length >= 3) return [];
    const shown = new Set(results.map((r) => r.vehicle.slug));
    return recommend({ ...profile, budget: stretchBudget }, weights).results.filter((r) => !shown.has(r.vehicle.slug)).slice(0, 3);
  }, [profile, weights, results, stretchBudget]);
  const allUnderBudget = `https://www.autoscout24.ch/fr/s?priceTo=${Math.round(profile.budget)}`;
  const summary = [
    chf(profile.budget), USAGE_LABELS[profile.usage], `${num(profile.kmPerYear)} km/an`,
    profile.bodies.length ? profile.bodies.map((b) => BODY_LABELS[b]).join("/") : null,
    profile.fuels.length ? profile.fuels.map((f) => FUEL_LABELS[f]).join("/") : null,
    profile.seats >= 7 ? "7 places" : null, profile.awd === "requis" ? "4×4" : null, profile.gearbox === "auto" ? "Automatique" : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-3 pb-10 pt-6 sm:px-6 sm:pt-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Vos recommandations</p>
          <h1 className="font-display mt-2 text-[1.9rem] leading-tight font-bold sm:text-5xl">{results.length ? (results.length === 1 ? "Votre achat le plus intelligent" : `Vos ${results.length} achats les plus intelligents`) : profile.budget < 3000 ? `À ${chf(profile.budget)}, il faut chercher malin` : "Aucun modèle ne correspond… encore"}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {summary.map((s) => <span key={s} className="rounded-full border border-mist bg-card px-3 py-1 text-sm">{s}</span>)}
            {profile.priorities.map((p) => <span key={p} className="rounded-full bg-signal-soft px-3 py-1 text-sm font-medium text-signal">{PRIORITY_LABELS[p]}</span>)}
          </div>
          <p className="mt-3 text-sm text-slate">{eligibleCount} modèles sur {totalCount} analysés correspondent à vos critères stricts. <Link href={`/${locale}/conseiller`} className="font-semibold underline underline-offset-4">Modifier mes réponses</Link></p>
        </div>
        <button className="btn btn-ghost w-full sm:w-auto sm:self-start lg:self-auto" onClick={() => setShowWeights(!showWeights)} aria-expanded={showWeights}>⚖︎ Ajuster les pondérations</button>
      </div>

      {showWeights && (
        <div className="card rise mt-6 grid gap-5 p-6 md:grid-cols-2 lg:grid-cols-3">
          {CRITERIA.map((c) => (
            <label key={c.key} className="block">
              <div className="flex justify-between text-sm"><span className="font-semibold">{c.label}</span><span className="tnum text-slate">{weights[c.key]}%</span></div>
              <input type="range" min={0} max={60} step={1} value={weights[c.key]} aria-label={c.label}
                onChange={(e) => setWeights((w) => normalise({ ...w, [c.key]: Math.max(0.1, +e.target.value) } as Record<Criterion, number>))} />
              <p className="text-xs text-slate">{c.help}</p>
            </label>
          ))}
          <button className="btn btn-ghost md:col-span-2 lg:col-span-3 justify-self-start" onClick={() => setWeights(weightsFor(profile.priorities))}>Réinitialiser</button>
        </div>
      )}

      {profile.budget < 3000 && (
        <div className="mt-6 rounded-2xl border border-amber/40 bg-amber-soft p-4 text-sm sm:p-5">
          <p className="font-semibold">Budget de {chf(profile.budget)} : c&apos;est possible, avec prudence.</p>
          <ul className="mt-2 space-y-1 text-ink-2">
            <li>• À ce prix, on trouve surtout des voitures de 12 à 20 ans. Visez la mécanique la plus simple et la plus fiable, pas l&apos;équipement.</li>
            <li>• Exigez une <strong>MFK récente</strong> (moins de 12 mois). Une voiture « non expertisée » peut cacher des réparations qui dépassent son prix.</li>
            <li>• Gardez CHF 500 à 1’000 de réserve pour les pneus, la batterie et un service.</li>
            <li>• Les prix affichés sont très incertains à cet âge : c&apos;est l&apos;état réel qui compte. Une inspection vaut d&apos;autant plus.</li>
          </ul>
        </div>
      )}

      {!results.length && profile.budget < 3000 && (
        <div className="card mt-6 p-5 sm:p-8">
          <p className="font-semibold">À ce prix, aucun modèle de notre sélection n&apos;est estimé en état de rouler avec une MFK valable.</p>
          <p className="mt-2 text-slate">Des annonces existent quand même, souvent des voitures « non expertisées » ou « pour bricoleur ». Elles peuvent valoir le coup si un garagiste les contrôle avant l&apos;achat. Voici toutes les annonces à {chf(profile.budget)} maximum, puis les modèles fiables les plus proches de votre budget.</p>
          <a href={allUnderBudget} target="_blank" rel="noopener nofollow" className="btn btn-primary mt-5 w-full sm:w-auto">Toutes les annonces ≤ {chf(profile.budget)} sur AutoScout24 ↗</a>
        </div>
      )}

      {!results.length && profile.budget >= 3000 && (
        <div className="card mt-8 p-8">
          <p className="font-semibold">Vos critères sont très restrictifs pour ce budget.</p>
          <p className="mt-2 text-slate">Essayez d&apos;élargir la motorisation ou la carrosserie, ou d&apos;augmenter légèrement le budget. Un 4×4 automatique 7 places sous CHF 15’000, par exemple, n&apos;existe pas en version fiable.</p>
          <Link href={`/${locale}/conseiller`} className="btn btn-primary mt-6">Modifier mes réponses</Link>
        </div>
      )}

      <ol className="mt-8 space-y-5">
        {results.map((r, i) => <RecCard key={r.vehicle.slug} r={r} rank={i + 1} weights={weights} profile={profile} locale={locale} defaultOpen={i === 0} />)}
      </ol>

      {stretch.length > 0 && (
        <section className="mt-10">
          <p className="eyebrow">Un peu au-dessus de votre budget</p>
          <h2 className="font-display mt-1 text-2xl font-bold">Avec environ {chf(stretchBudget)}, vous auriez aussi accès à :</h2>
          <p className="mt-1 text-sm text-slate">Prix estimés au-dessus de {chf(profile.budget)}. Certains vendeurs négocient, surtout sur les voitures anciennes. Les liens d&apos;annonces restent filtrés à votre budget.</p>
          <ol className="mt-5 space-y-5">
            {stretch.map((r, i) => <RecCard key={r.vehicle.slug} r={r} rank={results.length + i + 1} weights={weights} profile={profile} locale={locale} defaultOpen={false} />)}
          </ol>
        </section>
      )}

      {results.length > 0 && (
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Recevez vos résultats</p>
            <h2 className="font-display mt-2 text-2xl font-bold">Gardez votre top 5 sous la main</h2>
            <p className="mt-2 text-sm text-slate">Lien vers vos résultats + checklist d&apos;inspection pour chaque modèle, par e-mail.</p>
            <div className="mt-5"><LeadForm type="results_email" cta="M'envoyer mes résultats" context={{ profile, top: results.map((r) => r.vehicle.slug) }} /></div>
          </div>
          <div className="rounded-[1.25rem] bg-ink p-6 text-on-ink sm:p-8">
            <p className="eyebrow !text-on-ink/60">Rapport complet · CHF 14.90</p>
            <h2 className="font-display mt-2 text-2xl font-bold">Achetez avec un plan, pas avec de l&apos;espoir.</h2>
            <ul className="mt-4 space-y-2 text-sm opacity-90">
              {["Analyse détaillée des 5 modèles : versions, options, millésimes à cibler", "Liste complète des faiblesses connues et coûts de réparation typiques", "Fourchette de prix juste et stratégie de négociation", "Checklist d'inspection imprimable à apporter au vendeur"].map((x) => <li key={x}>✓ {x}</li>)}
            </ul>
            <div className="mt-6"><CheckoutButton plan="report" context={{ top: results.map((r) => r.vehicle.slug) }} className="btn bg-white text-[#0b1220]" /></div>
          </div>
        </div>
      )}

      <p className="mt-10 text-xs text-slate">Méthode : scores calculés par une formule déterministe et publique (<Link className="underline" href={`/${locale}/methodologie`}>méthodologie</Link>). Prix et coûts : <strong>estimations</strong> à confirmer sur les annonces. Fiabilité : <strong>avis éditorial</strong> basé sur des retours publiés, non une statistique certifiée. Aucun partenaire n&apos;influence ce classement.</p>
    </div>
  );
}

function RecCard({ r, rank, weights, profile, locale, defaultOpen }: { r: Recommendation; rank: number; weights: Record<Criterion, number>; profile: Profile; locale: string; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [inspect, setInspect] = useState(false);
  const v = r.vehicle;
  const maxPrice = profile.budget;
  const deprecPct = Math.round((1 - v.retention) * 100);
  return (
    <li className="card overflow-hidden rise" style={{ animationDelay: `${rank * 0.05}s` }}>
      <div className="grid gap-6 p-4 sm:p-7 lg:grid-cols-[1fr_20rem]">
        <div>
          <div className="flex items-start gap-4 sm:gap-5">
            <ScoreRing score={r.overall} size={76} />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate">#{rank} · {BODY_LABELS[v.body]} · {FUEL_LABELS[v.fuel]}</p>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">{v.make} {v.model}</h2>
              <p className="text-sm text-slate">{v.generation} · années recommandées <strong className="text-ink">{r.yearRange[0]}–{r.yearRange[1]}</strong></p>
            </div>
            <CarSilhouette body={v.body} className="ml-auto hidden h-16 shrink-0 text-ink-2 sm:block" />
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
            <Stat label="Prix réaliste (CHF)" value={`${num(r.priceRange[0])}–${num(r.priceRange[1])}`} prov="estimation" />
            <Stat label="Kilométrage idéal" value={`${(r.kmRange[0] / 1000).toFixed(0)}–${(r.kmRange[1] / 1000).toFixed(0)}k km`} prov="estimation" />
            <Stat label="Coût total / mois" value={chf(r.costs.total / 12)} prov="estimation" />
            <Stat label="Dépréciation" value={`≈ ${deprecPct}% / an`} prov="editorial" />
          </dl>

          <div className="mt-6">
            <p className="text-sm font-semibold">Pourquoi pour vous</p>
            <ul className="mt-2 space-y-1.5">{r.reasons.map((x) => <li key={x} className="flex gap-2 text-sm"><span className="text-signal">●</span>{x}</li>)}</ul>
          </div>
        </div>

        <div className="space-y-2.5 rounded-2xl bg-paper p-4">
          <p className="mb-1 text-xs font-semibold text-slate">Détail du score · pondération</p>
          {CRITERIA.map((c) => <Bar key={c.key} label={c.short} value={r.scores[c.key]} weight={weights[c.key]} />)}
          <p className="pt-1 text-[0.7rem] text-slate">Fiabilité : avis éditorial. <Link href={`/${locale}/methodologie`} className="underline">Comment c&apos;est calculé</Link></p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-mist px-4 py-4 sm:flex sm:flex-wrap sm:items-center sm:px-7">
        {listingTargets(v, r.yearRange[0], maxPrice).map((t) => (
          <a key={t.name} href={t.url} target="_blank" rel="noopener nofollow" className="btn btn-primary col-span-2 sm:!py-2" title={`Filtres : ${t.filters}`}>Annonces {t.name} ↗</a>
        ))}
        <button className="btn btn-signal sm:!py-2" onClick={() => setInspect(!inspect)}>Faire inspecter</button>
        <button className="btn btn-ghost sm:!py-2" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Masquer" : "Voir le détail"}</button>
        <Link className="col-span-2 py-2 text-center text-sm font-semibold underline underline-offset-4 sm:ml-auto sm:py-0" href={`/${locale}/modeles/${v.slug}`}>Guide du modèle</Link>
      </div>
      <p className="px-4 pb-4 text-xs text-slate sm:px-7">Filtres à appliquer sur la plateforme : <strong className="text-ink">{listingTargets(v, r.yearRange[0], maxPrice)[0].filters}</strong></p>

      {inspect && (
        <div className="border-t border-mist bg-paper px-4 py-6 sm:px-7">
          <p className="font-semibold">Inspection avant achat par un garage indépendant partenaire</p>
          <p className="mt-1 text-sm text-slate">Un mécanicien vérifie le véhicule avant que vous ne signiez. Tarif indicatif selon le garage, devis confirmé avant toute intervention.</p>
          <div className="mt-4 max-w-xl"><LeadForm type="inspection" withPhone withRegion cta="Demander une inspection" context={{ model: v.slug, year: r.year }} /></div>
        </div>
      )}

      {open && (
        <div className="grid gap-6 border-t border-mist px-4 py-6 sm:px-7 md:grid-cols-3">
          <div>
            <h3 className="text-sm font-semibold">Version recommandée</h3>
            <p className="mt-2 text-sm"><span className="text-slate">Moteur :</span> {v.engine}<br /><span className="text-slate">Boîte :</span> {v.gearbox}</p>
            {v.avoid.length > 0 && (<><h3 className="mt-4 text-sm font-semibold text-rust">À éviter</h3><ul className="mt-2 space-y-1 text-sm">{v.avoid.map((a) => <li key={a}>✕ {a}</li>)}</ul></>)}
            <h3 className="mt-4 text-sm font-semibold">Points forts</h3>
            <ul className="mt-2 space-y-1 text-sm">{v.strengths.map((a) => <li key={a}>+ {a}</li>)}</ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Faiblesses connues <Provenance kind="editorial" /></h3>
            <ul className="mt-2 space-y-1 text-sm">{r.cautions.map((a) => <li key={a}>– {a}</li>)}</ul>
            <h3 className="mt-4 text-sm font-semibold">À inspecter avant d&apos;acheter</h3>
            <ul className="mt-2 space-y-1 text-sm">{v.inspect.map((a) => <li key={a}>☐ {a}</li>)}<li>☐ Date de la prochaine expertise (MFK) sur le permis de circulation</li></ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Coût annuel estimé · {num(profile.kmPerYear)} km <Provenance kind="estimation" /></h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {(Object.keys(COST_LABELS) as (keyof typeof COST_LABELS)[]).map((k) => (
                <li key={k} className="flex justify-between"><span className="text-slate">{COST_LABELS[k]}</span><span className="tnum">{chf(r.costs[k])}</span></li>
              ))}
              <li className="flex justify-between border-t border-mist pt-1.5 font-semibold"><span>Total / an</span><span className="tnum">{chf(r.costs.total)}</span></li>
            </ul>
            <Link href={`/${locale}/cout-total?m=${v.slug}&y=${r.year}&p=${r.price}&km=${profile.kmPerYear}`} className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">Simuler sur 3 ou 5 ans →</Link>
          </div>
        </div>
      )}
    </li>
  );
}

function Stat({ label, value, prov }: { label: string; value: string; prov: "estimation" | "editorial" | "verifie" }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-slate">{label}</dt>
      <dd className="font-display tnum mt-0.5 text-[0.95rem] font-semibold whitespace-nowrap sm:text-lg">{value}</dd>
      <Provenance kind={prov} />
    </div>
  );
}
