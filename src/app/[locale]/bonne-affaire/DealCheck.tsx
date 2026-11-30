"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { bySlug } from "@/data/vehicles";
import { chf, estimatePrice, idealKmRange, num } from "@/lib/pricing";
import { ModelPicker, YearPicker, clampYear } from "@/components/ModelPicker";
import { Provenance } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";

type Flags = { service: boolean; mfkRecent: boolean; mfkSoon: boolean; accident: boolean; manyOwners: boolean; tires: boolean; code178: boolean; imported: boolean };
const FLAG_LABELS: Record<keyof Flags, string> = {
  service: "Carnet d'entretien complet avec factures",
  mfkRecent: "Expertisée (MFK) il y a moins de 12 mois",
  mfkSoon: "Prochaine MFK dans moins de 6 mois",
  accident: "Accident ou dégâts annoncés",
  manyOwners: "Plus de 2 détenteurs précédents",
  tires: "Pneus à remplacer (< 3 mm ou > 6 ans)",
  code178: "Code 178 sur le permis de circulation (leasing)",
  imported: "Importation parallèle / provenance étrangère",
};

export function DealCheck({ initialModel }: { initialModel: string }) {
  const [url, setUrl] = useState("");
  const [slug, setSlug] = useState(initialModel);
  const v = bySlug(slug)!;
  const [year, setYear] = useState(clampYear(initialModel, v.recommendedYears[1] - 3));
  const [km, setKm] = useState(80000);
  const [price, setPrice] = useState(0);
  const [seller, setSeller] = useState<"garage" | "prive">("garage");
  const [flags, setFlags] = useState<Flags>({ service: true, mfkRecent: false, mfkSoon: false, accident: false, manyOwners: false, tires: false, code178: false, imported: false });
  const [submitted, setSubmitted] = useState(false);
  const [insp, setInsp] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [nonce, setNonce] = useState(0);
  useEffect(() => { if (nonce) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [nonce]);

  const a = useMemo(() => {
    const base = estimatePrice(v, year, km);
    const fair = Math.round((seller === "garage" ? base * 1.08 : base) / 100) * 100;
    const p = price || fair;
    const delta = (p - fair) / fair;
    const [k1, k2] = idealKmRange(v, year);

    const redFlags: { level: "high" | "mid"; text: string }[] = [];
    if (flags.code178) redFlags.push({ level: "high", text: "Code 178 : changement de détenteur interdit sans accord de la société de leasing. N'achetez pas avant la levée écrite du code." });
    if (delta < -0.2) redFlags.push({ level: "high", text: "Prix anormalement bas : risque d'arnaque (acompte demandé, vendeur à l'étranger) ou de défaut caché. Ne payez jamais avant d'avoir vu la voiture et le permis." });
    if (flags.accident) redFlags.push({ level: "high", text: "Accident annoncé : exigez le rapport d'expertise de l'assurance et une inspection carrosserie/châssis." });
    if (!flags.service) redFlags.push({ level: "mid", text: "Historique d'entretien incomplet : le risque de panne coûteuse augmente nettement." });
    if (flags.imported) redFlags.push({ level: "mid", text: "Import parallèle : vérifiez la garantie constructeur en Suisse, la conformité (homologation) et l'historique kilométrique." });
    if (km > v.kmCeiling) redFlags.push({ level: "mid", text: `Kilométrage au-delà de ${num(v.kmCeiling)} km : le risque de grosses réparations augmente pour ce modèle.` });
    if (year < v.recommendedYears[0] || year > v.recommendedYears[1]) redFlags.push({ level: "mid", text: `Millésime hors de nos années recommandées (${v.recommendedYears[0]}–${v.recommendedYears[1]}).` });
    v.avoid.forEach((x) => redFlags.push({ level: "mid", text: `À vérifier : ${x}` }));

    const args: { text: string; chf: number; short?: string }[] = [];
    if (flags.mfkSoon) args.push({ text: "La prochaine expertise MFK arrive : préparation et réparations éventuelles à prévoir", chf: 600, short: "la préparation de la MFK" });
    if (!flags.service) args.push({ text: "Historique d'entretien incomplet : un grand service est à prévoir", chf: 800, short: "un grand service" });
    if (flags.tires) args.push({ text: "Pneus à remplacer (jeu complet)", chf: 700, short: "un jeu de pneus" });
    if (flags.manyOwners) args.push({ text: "Nombre de détenteurs élevé, ce qui pèse sur la revente", chf: Math.round(fair * 0.03 / 50) * 50 });
    if (flags.accident) args.push({ text: "Véhicule accidenté, ce qui entraîne une décote à la revente", chf: Math.round(fair * 0.08 / 50) * 50 });
    if (km > k2) args.push({ text: `Kilométrage supérieur à la plage idéale (${num(k1)}–${num(k2)} km)`, chf: Math.round(((km - k2) / 10000) * fair * 0.02 / 50) * 50 });
    if (v.weaknesses[0]) args.push({ text: `Faiblesse connue du modèle : ${v.weaknesses[0]}`, chf: 0 });
    const sumArgs = args.reduce((s, x) => s + x.chf, 0);

    const target = Math.max(0, Math.round((Math.min(p, fair) - sumArgs * 0.5) / 100) * 100);
    const opening = Math.max(0, Math.round((Math.min(p, fair) - sumArgs) * 0.95 / 100) * 100);
    const walkAway = Math.round((fair * 1.03 - sumArgs * 0.3) / 100) * 100;

    let verdict: { label: string; tone: string; text: string };
    if (delta < -0.2) verdict = { label: "Prix suspect", tone: "rust", text: "Bien en dessous de notre estimation. Une bonne affaire de cette ampleur cache souvent un problème." };
    else if (delta < -0.08) verdict = { label: "Bonne affaire", tone: "signal", text: "Le prix est sous notre estimation pour cette année et ce kilométrage." };
    else if (delta <= 0.12) verdict = { label: "Prix correct", tone: "signal", text: "Le prix est cohérent avec notre estimation. Négociez avec les arguments ci-dessous." };
    else verdict = { label: "Trop cher", tone: "amber", text: "Nettement au-dessus de notre estimation (±12 %). Vérifiez l'équipement et les options. Sinon, négociez fermement ou cherchez un autre exemplaire." };
    return { fair, delta, redFlags, args, sumArgs, target, opening, walkAway, verdict, p };
  }, [v, year, km, price, seller, flags]);

  const toneCls = { signal: "bg-signal-soft text-signal", amber: "bg-amber-soft text-amber", rust: "bg-rust-soft text-rust" } as Record<string, string>;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-3 sm:px-6 lg:grid-cols-[24rem_1fr]">
      <form className="card h-fit space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); setNonce((n) => n + 1); }}>
        <label className="field">Lien de l&apos;annonce (optionnel)
          <input className="input" type="url" placeholder="https://www.autoscout24.ch/…" value={url} onChange={(e) => setUrl(e.target.value)} />
          <span className="text-xs">Nous ne lisons pas automatiquement les annonces : les conditions des plateformes l&apos;interdisent. Recopiez les informations ci-dessous.</span>
        </label>
        <ModelPicker value={slug} onChange={(s) => { setSlug(s); setYear(clampYear(s, year)); }} />
        <div className="grid grid-cols-2 gap-3">
          <YearPicker slug={slug} value={year} onChange={setYear} />
          <label className="field">Kilométrage<input className="input tnum" type="number" inputMode="numeric" min={0} step={1000} value={km} onChange={(e) => setKm(+e.target.value)} /></label>
        </div>
        <label className="field">Prix demandé (CHF)<input className="input tnum" type="number" inputMode="numeric" min={0} step={100} required placeholder="ex. 18900" value={price || ""} onChange={(e) => setPrice(+e.target.value)} /></label>
        <div className="flex gap-2">{([["garage", "Garage"], ["prive", "Particulier"]] as const).map(([k, l]) => <button type="button" key={k} className="chip flex-1 justify-center" aria-pressed={seller === k} onClick={() => setSeller(k)}>{l}</button>)}</div>
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium text-slate">Ce que dit l&apos;annonce ou le vendeur</legend>
          {(Object.keys(FLAG_LABELS) as (keyof Flags)[]).map((k) => (
            <label key={k} className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--signal)]" checked={flags[k]} onChange={(e) => setFlags({ ...flags, [k]: e.target.checked })} />{FLAG_LABELS[k]}</label>
          ))}
        </fieldset>
        <button className="btn btn-primary w-full">Analyser cette annonce</button>
      </form>

      {!submitted ? (
        <div className="card hidden min-h-80 place-items-center p-10 text-center lg:grid">
          <div className="max-w-sm"><p className="font-display text-2xl font-bold">Collez une annonce, obtenez un verdict.</p><p className="mt-2 text-slate">Prix juste estimé, signaux d&apos;alerte, et un script de négociation avec des arguments chiffrés.</p></div>
        </div>
      ) : (
        <div ref={resultRef} className="scroll-mt-20 space-y-5 rise">
          <div className="card p-6 sm:p-8">
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${toneCls[a.verdict.tone]}`}>{a.verdict.label}</span>
            <p className="mt-3 text-lg">{a.verdict.text}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div><p className="text-sm text-slate">Prix demandé</p><p className="font-display tnum text-3xl font-bold">{chf(a.p)}</p></div>
              <div><p className="text-sm text-slate">Notre estimation <Provenance kind="estimation" /></p><p className="font-display tnum text-3xl font-bold">{chf(a.fair)}</p></div>
              <div><p className="text-sm text-slate">Écart</p><p className={`font-display tnum text-3xl font-bold ${a.delta > 0.12 ? "text-amber" : a.delta < -0.2 ? "text-rust" : "text-signal"}`}>{a.delta > 0 ? "+" : ""}{Math.round(a.delta * 100)}%</p></div>
            </div>
            <p className="mt-4 text-xs text-slate">Estimation issue de notre modèle de dépréciation ({v.make} {v.model} {year}, {num(km)} km{seller === "garage" ? ", majoration garage/garantie incluse" : ""}). Ce n&apos;est pas une cotation officielle : comparez avec 3 à 5 annonces similaires.</p>
          </div>

          {a.redFlags.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display text-xl font-bold">Signaux d&apos;alerte</h2>
              <ul className="mt-3 space-y-2">{a.redFlags.map((f) => <li key={f.text} className={`rounded-xl p-3 text-sm ${f.level === "high" ? "bg-rust-soft" : "bg-amber-soft"}`}><strong>{f.level === "high" ? "Critique" : "Attention"} · </strong>{f.text}</li>)}</ul>
            </div>
          )}

          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">Votre stratégie de négociation</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-slate">Offre d&apos;ouverture</p><p className="font-display tnum text-2xl font-bold">{chf(a.opening)}</p></div>
              <div className="rounded-xl bg-signal-soft p-4"><p className="text-xs text-signal">Prix cible</p><p className="font-display tnum text-2xl font-bold">{chf(a.target)}</p></div>
              <div className="rounded-xl bg-paper p-4"><p className="text-xs text-slate">Prix maximum (sinon partez)</p><p className="font-display tnum text-2xl font-bold">{chf(a.walkAway)}</p></div>
            </div>
            {a.args.length > 0 && (
              <ul className="mt-5 space-y-2 text-sm">{a.args.map((x) => <li key={x.text} className="flex justify-between gap-4 border-b border-mist pb-2"><span>{x.text}</span>{x.chf > 0 && <span className="tnum shrink-0 font-semibold">– {chf(x.chf)}</span>}</li>)}</ul>
            )}
            <div className="mt-5 rounded-xl border border-mist p-4 text-sm leading-relaxed">
              <p className="font-semibold">Script suggéré</p>
              <p className="mt-2 italic text-slate">« Bonjour, la voiture m&apos;intéresse. J&apos;ai comparé avec des annonces similaires : pour une {year} à {num(km)} km, on se situe plutôt autour de {chf(a.fair)}. {a.args.filter((x) => x.chf > 0).length ? `Il faudra en plus prévoir ${a.args.filter((x) => x.chf > 0).map((x) => x.text.toLowerCase()).slice(0, 2).join(" et ")}, soit environ ${chf(a.sumArgs)}. ` : ""}Je peux vous proposer {chf(a.opening)}, sous réserve d&apos;une inspection par mon garagiste. »</p>
            </div>
          </div>

          <div className="rounded-[1.25rem] bg-ink p-6 text-on-ink">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><p className="font-display text-xl font-bold">Ne signez rien sans inspection.</p><p className="text-sm opacity-70">Un garage indépendant partenaire contrôle la voiture avant votre achat.</p></div>
              <button className="btn btn-signal" onClick={() => setInsp(!insp)}>Réserver une inspection</button>
            </div>
            {insp && <div className="mt-5 max-w-xl rounded-xl bg-card p-5 text-ink"><LeadForm type="inspection" withPhone withRegion cta="Demander une inspection" context={{ model: slug, year, km, price: a.p, url: url || undefined }} /></div>}
          </div>
          <p className="text-sm"><Link href={`/fr/modeles/${slug}`} className="font-semibold underline underline-offset-4">Guide complet {v.make} {v.model}</Link> · <Link href="/fr/avant-achat" className="font-semibold underline underline-offset-4">Checklist avant achat</Link></p>
        </div>
      )}
    </div>
  );
}
