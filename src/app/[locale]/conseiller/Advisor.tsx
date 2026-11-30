"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import type { BodyType, Fuel } from "@/data/vehicles";
import {
  BODY_LABELS, DEFAULT_PROFILE, FUEL_LABELS, PRIORITY_LABELS, USAGE_LABELS, profileToQuery,
  type Priority, type Profile, type Usage,
} from "@/lib/profile";
import type { Roads } from "@/lib/costs";
import { chf, num } from "@/lib/pricing";

type StepId = "budget" | "usage" | "bodies" | "seats" | "km" | "roads" | "fuels" | "charging" | "awd" | "gearbox" | "priorities";

interface Step { id: StepId; q: string; hint?: string; show?: (p: Profile) => boolean; answer: (p: Profile) => string }

const STEPS: Step[] = [
  { id: "budget", q: "Bonjour ! Combien êtes-vous prêt à dépenser pour l'achat ?", hint: "Tapez votre montant maximum en francs. Les coûts d'usage sont calculés séparément.", answer: (p) => chf(p.budget) },
  { id: "usage", q: "À quoi servira principalement cette voiture ?", answer: (p) => USAGE_LABELS[p.usage] },
  { id: "bodies", q: "Un type de carrosserie en tête ?", hint: "Plusieurs choix possibles, ou « Peu importe ».", answer: (p) => (p.bodies.length ? p.bodies.map((b) => BODY_LABELS[b]).join(", ") : "Peu importe") },
  { id: "seats", q: "Combien de places vous faut-il au minimum ?", answer: (p) => (p.seats >= 7 ? "7 places" : "5 places") },
  { id: "km", q: "Combien de kilomètres roulez-vous par an, environ ?", hint: "La moyenne suisse tourne autour de 12–15’000 km.", answer: (p) => `${num(p.kmPerYear)} km / an` },
  { id: "roads", q: "Vous roulez surtout…", answer: (p) => ({ ville: "En ville", mixte: "Un peu de tout", autoroute: "Sur autoroute" })[p.roads] },
  { id: "fuels", q: "Une préférence de motorisation ?", hint: "Laissez « Peu importe » et nous choisirons la plus adaptée à vos trajets.", answer: (p) => (p.fuels.length ? p.fuels.map((f) => FUEL_LABELS[f]).join(", ") : "Peu importe") },
  { id: "charging", q: "Pourriez-vous recharger une voiture électrique à domicile ou au travail ?", show: (p) => !p.fuels.length || p.fuels.includes("electrique"), answer: (p) => (p.homeCharging ? "Oui" : "Non") },
  { id: "awd", q: "Le 4×4, c'est important pour vous ?", hint: "Montagne, chalet, routes enneigées ?", answer: (p) => ({ requis: "Indispensable", apprecie: "Un plus", non: "Pas nécessaire" })[p.awd] },
  { id: "gearbox", q: "Boîte de vitesses ?", answer: (p) => (p.gearbox === "auto" ? "Automatique uniquement" : "Peu importe") },
  { id: "priorities", q: "Dernière question : qu'est-ce qui compte le plus pour vous ?", hint: "Choisissez jusqu'à 3 priorités. Elles ajustent la pondération du score.", answer: (p) => p.priorities.map((x) => PRIORITY_LABELS[x]).join(", ") || "Équilibré" },
];

function Chip<T>({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode; value?: T }) {
  return <button type="button" className="chip" aria-pressed={on} onClick={onClick}>{children}</button>;
}

export function Advisor({ locale }: { locale: string }) {
  const router = useRouter();
  const [p, setP] = useState<Profile>({ ...DEFAULT_PROFILE, budget: 0, priorities: [] });
  const [i, setI] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);

  const steps = useMemo(() => STEPS.filter((s) => !s.show || s.show(p)), [p]);
  const step = steps[Math.min(i, steps.length - 1)];
  const done = i >= steps.length;
  const progress = Math.round((Math.min(i, steps.length) / steps.length) * 100);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [i]);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));
  const toggle = <T,>(arr: T[], v: T, max = 99) => (arr.includes(v) ? arr.filter((x) => x !== v) : arr.length >= max ? arr : [...arr, v]);
  const next = () => setI((n) => n + 1);
  const pick = <K extends keyof Profile>(k: K, v: Profile[K]) => { set(k, v); setTimeout(next, 120); };

  const finish = () => router.push(`/${locale}/resultats?${profileToQuery(p)}`);

  function renderInput() {
    switch (step.id) {
      case "budget":
        return <BudgetInput value={p.budget} onChange={(b) => set("budget", b)} onSubmit={next} />;
      case "usage":
        return <div className="flex flex-wrap gap-2">{(Object.keys(USAGE_LABELS) as Usage[]).map((u) => <Chip key={u} on={p.usage === u} onClick={() => pick("usage", u)}>{USAGE_LABELS[u]}</Chip>)}</div>;
      case "bodies":
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Chip on={!p.bodies.length} onClick={() => set("bodies", [])}>Peu importe</Chip>
              {(Object.keys(BODY_LABELS) as BodyType[]).map((b) => <Chip key={b} on={p.bodies.includes(b)} onClick={() => setP((x) => ({ ...x, bodies: toggle(x.bodies, b) }))}>{BODY_LABELS[b]}</Chip>)}
            </div>
            <button className="btn btn-primary w-full sm:w-auto" onClick={next}>Continuer</button>
          </div>
        );
      case "seats":
        return <div className="flex flex-wrap gap-2">{[[2, "2 à 4"], [5, "5"], [7, "7"]].map(([n, l]) => <Chip key={n} on={p.seats === n} onClick={() => pick("seats", n as number)}>{l} places</Chip>)}</div>;
      case "km":
        return (
          <div className="space-y-4">
            <div className="font-display tnum text-4xl font-bold">{num(p.kmPerYear)} <span className="text-xl text-slate">km/an</span></div>
            <input type="range" min={3000} max={50000} step={1000} value={p.kmPerYear} onChange={(e) => set("kmPerYear", +e.target.value)} aria-label="Kilomètres par an" />
            <div className="flex flex-wrap gap-2">{[8000, 12000, 15000, 20000, 30000].map((k) => <Chip key={k} on={p.kmPerYear === k} onClick={() => set("kmPerYear", k)}>{num(k)}</Chip>)}</div>
            <button className="btn btn-primary w-full sm:w-auto" onClick={next}>Continuer</button>
          </div>
        );
      case "roads":
        return <div className="flex flex-wrap gap-2">{([["ville", "En ville"], ["mixte", "Un peu de tout"], ["autoroute", "Surtout autoroute"]] as [Roads, string][]).map(([r, l]) => <Chip key={r} on={p.roads === r} onClick={() => pick("roads", r)}>{l}</Chip>)}</div>;
      case "fuels":
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Chip on={!p.fuels.length} onClick={() => set("fuels", [])}>Peu importe</Chip>
              {(Object.keys(FUEL_LABELS) as Fuel[]).map((f) => <Chip key={f} on={p.fuels.includes(f)} onClick={() => setP((x) => ({ ...x, fuels: toggle(x.fuels, f) }))}>{FUEL_LABELS[f]}</Chip>)}
            </div>
            <button className="btn btn-primary w-full sm:w-auto" onClick={next}>Continuer</button>
          </div>
        );
      case "charging":
        return <div className="flex flex-wrap gap-2"><Chip on={p.homeCharging} onClick={() => pick("homeCharging", true)}>Oui</Chip><Chip on={!p.homeCharging} onClick={() => pick("homeCharging", false)}>Non / je ne sais pas</Chip></div>;
      case "awd":
        return <div className="flex flex-wrap gap-2">{([["requis", "Indispensable"], ["apprecie", "Un plus"], ["non", "Pas nécessaire"]] as [Profile["awd"], string][]).map(([a, l]) => <Chip key={a} on={p.awd === a} onClick={() => pick("awd", a)}>{l}</Chip>)}</div>;
      case "gearbox":
        return <div className="flex flex-wrap gap-2"><Chip on={p.gearbox === "auto"} onClick={() => pick("gearbox", "auto")}>Automatique uniquement</Chip><Chip on={p.gearbox === "indifferent"} onClick={() => pick("gearbox", "indifferent")}>Peu importe</Chip></div>;
      case "priorities":
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">{(Object.keys(PRIORITY_LABELS) as Priority[]).map((k) => <Chip key={k} on={p.priorities.includes(k)} onClick={() => setP((x) => ({ ...x, priorities: toggle(x.priorities, k, 3) }))}>{PRIORITY_LABELS[k]}</Chip>)}</div>
            <p className="text-xs text-slate">{p.priorities.length}/3 sélectionnées</p>
            <button className="btn btn-signal w-full sm:w-auto" onClick={() => { next(); setTimeout(finish, 900); }}>Voir mes recommandations →</button>
          </div>
        );
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6">
      <div className="sticky top-14 sm:top-16 z-10 -mx-4 bg-paper/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between text-xs font-semibold text-slate">
          <span>{done ? "Analyse en cours…" : `Question ${i + 1} sur ${steps.length}`}</span>
          {i > 0 && !done && <button className="underline underline-offset-4" onClick={() => setI(i - 1)}>← Retour</button>}
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-mist"><div className="h-full rounded-full bg-signal transition-all duration-300" style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="mt-6 space-y-5">
        {steps.slice(0, Math.min(i, steps.length)).map((s, idx) => (
          <div key={s.id} className="space-y-2">
            <Bubble>{s.q}</Bubble>
            <div className="flex justify-end">
              <button onClick={() => setI(idx)} className="max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-on-ink text-sm hover:opacity-90" title="Modifier">{s.answer(p)}</button>
            </div>
          </div>
        ))}

        {!done && (
          <div key={step.id} className="rise space-y-3">
            <Bubble>{step.q}{step.hint && <span className="mt-1 block text-sm text-slate">{step.hint}</span>}</Bubble>
            <div className="card p-5">{renderInput()}</div>
          </div>
        )}

        {done && (
          <div className="rise space-y-3">
            <Bubble>
              Parfait. J&apos;analyse les modèles du marché suisse selon la fiabilité, le coût total sur votre kilométrage, la dépréciation et vos priorités…
              <span className="mt-3 flex gap-1.5">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-signal" style={{ animationDelay: `${d * 0.15}s` }} />)}</span>
            </Bubble>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <LogoMark size={32} className="mt-0.5 shrink-0" />
      <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-mist bg-card px-4 py-3 font-medium shadow-card">{children}</div>
    </div>
  );
}

const MIN_BUDGET = 500;
const MAX_BUDGET = 250000;

function BudgetInput({ value, onChange, onSubmit }: { value: number; onChange: (n: number) => void; onSubmit: () => void }) {
  const [text, setText] = useState(value ? num(value) : "");
  const [touched, setTouched] = useState(false);
  const amount = Number(text.replace(/\D/g, "")) || 0;
  const error = !amount ? "Indiquez un montant." : amount < MIN_BUDGET ? `Indiquez au moins ${chf(MIN_BUDGET)}.` : amount > MAX_BUDGET ? `Maximum ${chf(MAX_BUDGET)}.` : "";

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => { e.preventDefault(); setTouched(true); if (!error) onSubmit(); }}
    >
      <label className="block">
        <span className="sr-only">Budget maximum en francs suisses</span>
        <div className={`flex items-center gap-3 rounded-2xl border-2 bg-paper px-4 py-3 transition-colors focus-within:border-signal ${touched && error ? "border-rust" : "border-mist"}`}>
          <span className="font-display text-2xl font-bold text-slate">CHF</span>
          <input
            autoFocus
            type="text"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            placeholder="20’000"
            value={text}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 7);
              const n = Number(digits) || 0;
              setText(digits ? num(n) : "");
              onChange(n);
            }}
            onBlur={() => setTouched(true)}
            className="font-display tnum w-full min-w-0 bg-transparent text-4xl font-bold outline-none placeholder:text-mist"
            aria-invalid={touched && !!error}
            aria-describedby="budget-help"
          />
        </div>
      </label>
      <p id="budget-help" className={`text-sm ${touched && error ? "text-rust" : "text-slate"}`}>
        {touched && error ? error : amount && amount < 3000 ? "Petit budget : nous chercherons des modèles anciens mais réputés fiables, et vous dirons quoi vérifier." : "Votre plafond réel, sans arrondir. Nous chercherons aussi des options moins chères."}
      </p>
      <button className="btn btn-primary w-full sm:w-auto" disabled={!!error}>Continuer</button>
    </form>
  );
}
