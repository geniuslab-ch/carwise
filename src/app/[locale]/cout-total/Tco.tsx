"use client";
import { useMemo, useState } from "react";
import { bySlug } from "@/data/vehicles";
import { chf, estimatePrice, num } from "@/lib/pricing";
import { COST_LABELS, ownershipCost, ASSUMPTIONS, type Roads } from "@/lib/costs";
import { ModelPicker, YearPicker, clampYear } from "@/components/ModelPicker";
import { Provenance } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";

const COLORS = ["#0b1220", "#12a26b", "#4cbf8f", "#d98a0b", "#8a93a3", "#c2412d", "#c9cdd4"];

export function Tco({ init }: { init: { m: string; y: number; p?: number; km: number } }) {
  const [slug, setSlug] = useState(init.m);
  const [year, setYear] = useState(clampYear(init.m, init.y));
  const [price, setPrice] = useState<number>(init.p ?? estimatePrice(bySlug(init.m)!, init.y));
  const [km, setKm] = useState(init.km);
  const [roads, setRoads] = useState<Roads>("mixte");
  const [years, setYears] = useState<3 | 5>(5);
  const [home, setHome] = useState(true);
  const [ins, setIns] = useState(false);
  const v = bySlug(slug)!;

  const r = useMemo(() => ownershipCost({ vehicle: v, year, price, kmPerYear: km, roads, homeCharging: home }, years), [v, year, price, km, roads, home, years]);
  const keys = Object.keys(COST_LABELS) as (keyof typeof COST_LABELS)[];

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-3 pb-20 sm:px-6 lg:grid-cols-[22rem_1fr] lg:pb-0">
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-mist bg-paper/95 px-4 pt-3 pb-safe backdrop-blur-md lg:hidden">
        <span className="text-sm text-slate">{years} ans · {v.make} {v.model}</span>
        <span className="font-display tnum text-lg font-bold">{chf(r.perMonth)}<span className="text-sm font-medium text-slate">/mois</span></span>
      </div>
      <div className="card h-fit space-y-4 p-5">
        <ModelPicker value={slug} onChange={(s) => { setSlug(s); const y = clampYear(s, year); setYear(y); setPrice(estimatePrice(bySlug(s)!, y)); }} />
        <YearPicker slug={slug} value={year} onChange={(y) => { setYear(y); setPrice(estimatePrice(v, y)); }} />
        <label className="field">Prix d&apos;achat (CHF)<input className="input tnum" type="number" inputMode="numeric" min={1000} step={100} value={price} onChange={(e) => setPrice(Math.max(0, +e.target.value))} /></label>
        <label className="field">Kilomètres par an : <span className="tnum font-semibold text-ink">{num(km)}</span><input type="range" min={3000} max={40000} step={1000} value={km} onChange={(e) => setKm(+e.target.value)} /></label>
        <label className="field">Trajets
          <select className="input" value={roads} onChange={(e) => setRoads(e.target.value as Roads)}><option value="ville">Surtout ville</option><option value="mixte">Mixte</option><option value="autoroute">Surtout autoroute</option></select>
        </label>
        {v.fuel === "electrique" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={home} onChange={(e) => setHome(e.target.checked)} className="accent-[var(--signal)]" /> Recharge à domicile</label>}
        <div className="flex gap-2">{([3, 5] as const).map((n) => <button key={n} className="chip flex-1 justify-center" aria-pressed={years === n} onClick={() => setYears(n)}>{n} ans</button>)}</div>
      </div>

      <div className="space-y-6">
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Coût réel sur {years} ans <Provenance kind="estimation" /></p>
              <p className="font-display tnum mt-2 text-4xl font-bold sm:text-5xl">{chf(r.totals.total)}</p>
              <p className="mt-1 text-slate"><span className="tnum font-semibold text-ink">{chf(r.perMonth)}</span> / mois · <span className="tnum">{r.perKm.toFixed(2)}</span> CHF / km</p>
            </div>
            <div className="text-right"><p className="text-sm text-slate">Valeur estimée à la revente</p><p className="font-display tnum text-2xl font-bold">{chf(r.resaleValue)}</p></div>
          </div>
          <div className="mt-8 flex h-4 overflow-hidden rounded-full">
            {keys.map((k, i) => <div key={k} title={COST_LABELS[k]} style={{ width: `${(r.totals[k] / r.totals.total) * 100}%`, background: COLORS[i] }} />)}
          </div>
          <ul className="mt-6 grid gap-x-10 gap-y-2 sm:grid-cols-2">
            {keys.map((k, i) => (
              <li key={k} className="flex items-center justify-between border-b border-mist py-2 text-sm">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />{COST_LABELS[k]}</span>
                <span className="tnum font-semibold">{chf(r.totals[k])} <span className="font-normal text-slate">· {Math.round((r.totals[k] / r.totals.total) * 100)}%</span></span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-semibold">L&apos;assurance pèse {chf(r.totals.insurance / years)} / an dans cette estimation.</p><p className="text-sm text-slate">Recevez une offre réelle d&apos;un partenaire d&apos;assurance autorisé.</p></div>
            <button className="btn btn-primary" onClick={() => setIns(!ins)}>Obtenir une offre</button>
          </div>
          {ins && <div className="mt-5 max-w-xl"><LeadForm type="insurance" withRegion cta="Être contacté pour une offre" context={{ model: slug, year, price }} /></div>}
        </div>

        <details className="rounded-2xl border border-mist p-5 text-sm text-slate">
          <summary className="cursor-pointer font-semibold text-ink">Hypothèses de calcul</summary>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>Essence CHF {ASSUMPTIONS.petrolPerL}/l, diesel CHF {ASSUMPTIONS.dieselPerL}/l, électricité CHF {ASSUMPTIONS.kwhHome}/kWh à domicile et CHF {ASSUMPTIONS.kwhPublic}/kWh en public.</li>
            <li>Dépréciation : taux annuel propre au modèle, appliqué à la valeur résiduelle.</li>
            <li>Assurance : conducteur de 30+ ans, bonus moyen, casco complète jusqu&apos;à 4 ans puis partielle. Votre prime réelle peut varier fortement.</li>
            <li>Impôt cantonal : moyenne indicative pour la Suisse romande (VD, GE, FR, NE, VS, JU appliquent des barèmes différents). Réduction approximative pour l&apos;électrique.</li>
            <li>Réserve réparations : dépend de la fiabilité estimée, de l&apos;âge et du kilométrage. Vignette CHF 40 et provision MFK incluses.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
