"use client";
import { useMemo, useState } from "react";
import { bySlug } from "@/data/vehicles";
import { CRITERIA, DEFAULT_WEIGHTS, scoreVehicle } from "@/lib/scoring";
import { DEFAULT_PROFILE } from "@/lib/profile";
import { chf, estimatePrice, num } from "@/lib/pricing";
import { ownershipCost, type Roads } from "@/lib/costs";
import { ModelPicker, YearPicker, clampYear } from "@/components/ModelPicker";
import { CarSilhouette, ScoreRing, Provenance } from "@/components/ui";
import { scoreColor } from "@/lib/scoring";

export function Compare({ initialA, initialB }: { initialA: string; initialB: string }) {
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [ya, setYa] = useState(() => bySlug(initialA)!.recommendedYears[1] - 2);
  const [yb, setYb] = useState(() => bySlug(initialB)!.recommendedYears[1] - 2);
  const [km, setKm] = useState(15000);
  const [roads, setRoads] = useState<Roads>("mixte");

  const res = useMemo(() => {
    return [[a, clampYear(a, ya)], [b, clampYear(b, yb)]].map(([slug, y]) => {
      const v = bySlug(slug as string)!;
      const price = estimatePrice(v, y as number);
      const budget = Math.max(estimatePrice(bySlug(a)!, clampYear(a, ya)), estimatePrice(bySlug(b)!, clampYear(b, yb)));
      const s = scoreVehicle(v, { ...DEFAULT_PROFILE, budget, kmPerYear: km, roads, priorities: [] }, y as number, DEFAULT_WEIGHTS);
      const tco = ownershipCost({ vehicle: v, year: y as number, price, kmPerYear: km, roads }, 5);
      return { v, s, tco, price };
    });
  }, [a, b, ya, yb, km, roads]);

  const [L, R] = res;
  const winner = L.s.overall === R.s.overall ? null : L.s.overall > R.s.overall ? L : R;
  const loser = winner === L ? R : L;
  const wins = winner ? CRITERIA.filter((c) => winner.s.scores[c.key] > loser.s.scores[c.key] + 4) : [];

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6">
      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <ModelPicker label="Voiture A" value={a} onChange={(s) => { setA(s); setYa(bySlug(s)!.recommendedYears[1] - 2); }} />
        <YearPicker slug={a} value={clampYear(a, ya)} onChange={setYa} />
        <ModelPicker label="Voiture B" value={b} onChange={(s) => { setB(s); setYb(bySlug(s)!.recommendedYears[1] - 2); }} />
        <YearPicker slug={b} value={clampYear(b, yb)} onChange={setYb} />
        <label className="field sm:col-span-2">Kilomètres par an : <span className="tnum text-ink font-semibold">{num(km)}</span><input type="range" min={3000} max={40000} step={1000} value={km} onChange={(e) => setKm(+e.target.value)} /></label>
        <label className="field sm:col-span-2">Type de trajets
          <select className="input" value={roads} onChange={(e) => setRoads(e.target.value as Roads)}><option value="ville">Surtout ville</option><option value="mixte">Mixte</option><option value="autoroute">Surtout autoroute</option></select>
        </label>
      </div>

      {winner && (
        <div className="rise mt-6 rounded-2xl bg-signal-soft p-5">
          <p className="font-semibold text-signal">Notre verdict : {winner.v.make} {winner.v.model} ({winner.s.overall} vs {loser.s.overall})</p>
          <p className="mt-1 text-sm">Elle l&apos;emporte sur {wins.length ? wins.map((c) => c.label.toLowerCase()).join(", ") : "l'équilibre général"}. Sur 5 ans, l&apos;écart de coût total est de <strong className="tnum">{chf(Math.abs(L.tco.totals.total - R.tco.totals.total))}</strong> en faveur de la {L.tco.totals.total < R.tco.totals.total ? `${L.v.model}` : `${R.v.model}`}.</p>
        </div>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {res.map(({ v, s, tco, price }, idx) => (
          <div key={idx} className={`card p-6 ${winner === res[idx] ? "ring-2 ring-signal" : ""}`}>
            <div className="flex items-center gap-4">
              <ScoreRing score={s.overall} size={76} />
              <div><h2 className="font-display text-2xl font-bold">{v.make} {v.model}</h2><p className="text-sm text-slate">{s.year} · {v.engine}</p></div>
            </div>
            <CarSilhouette body={v.body} className="my-4 h-16 text-ink-2" />
            <div className="space-y-3">
              {CRITERIA.map((c) => {
                const other = res[1 - idx];
                const better = s.scores[c.key] > other.s.scores[c.key];
                return (
                  <div key={c.key} className="grid grid-cols-[7rem_1fr_2.5rem] items-center gap-3 text-sm">
                    <span className="text-slate">{c.short}</span>
                    <div className="h-2 rounded-full bg-mist"><div className="h-full rounded-full" style={{ width: `${s.scores[c.key]}%`, background: scoreColor(s.scores[c.key]) }} /></div>
                    <span className={`tnum text-right font-semibold ${better ? "text-signal" : ""}`}>{s.scores[c.key]}</span>
                  </div>
                );
              })}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-slate">Prix estimé</dt><dd className="tnum font-semibold">{chf(price)}</dd></div>
              <div><dt className="text-slate">Coût 5 ans</dt><dd className="tnum font-semibold">{chf(tco.totals.total)}</dd></div>
              <div><dt className="text-slate">Par mois</dt><dd className="tnum font-semibold">{chf(tco.perMonth)}</dd></div>
              <div><dt className="text-slate">Valeur de revente à 5 ans</dt><dd className="tnum font-semibold">{chf(tco.resaleValue)}</dd></div>
              <div><dt className="text-slate">Puissance</dt><dd className="tnum font-semibold">{Math.round(v.powerKw * 1.36)} ch</dd></div>
              <div><dt className="text-slate">Coffre · places</dt><dd className="tnum font-semibold">{v.bootL} l · {v.seats}</dd></div>
            </dl>
            <p className="mt-4 text-xs text-slate"><Provenance kind="estimation" /> prix et coûts · <Provenance kind="editorial" /> fiabilité</p>
            <ul className="mt-4 space-y-1 text-sm">{v.weaknesses.map((w) => <li key={w}>– {w}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}
