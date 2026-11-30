import type { BodyType } from "@/data/vehicles";
import { scoreColor } from "@/lib/scoring";

export function ScoreRing({ score, size = 72, stroke = 7, label = true }: { score: number; size?: number; stroke?: number; label?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = scoreColor(score);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Score CarWise ${score} sur 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--mist)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.7,.2,1)" }} />
      </svg>
      {label && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display tnum font-bold leading-none" style={{ fontSize: size * 0.32 }}>{score}</span>
        </div>
      )}
    </div>
  );
}

export function Bar({ value, label, weight }: { value: number; label: string; weight?: number }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-2 text-sm sm:grid-cols-[7.5rem_1fr_2.2rem] sm:gap-3">
      <span className="text-slate truncate">{label}{weight !== undefined && <span className="text-xs opacity-70"> · {Math.round(weight)}%</span>}</span>
      <div className="h-2 rounded-full bg-mist overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: scoreColor(value), transition: "width .5s ease" }} />
      </div>
      <span className="tnum text-right font-semibold">{value}</span>
    </div>
  );
}

type Prov = "verifie" | "estimation" | "editorial";
const PROV: Record<Prov, { label: string; cls: string; title: string }> = {
  verifie: { label: "Vérifié", cls: "bg-signal-soft text-signal", title: "Donnée vérifiée auprès d'une source citée" },
  estimation: { label: "Estimation", cls: "bg-amber-soft text-amber", title: "Calculée par notre modèle transparent — à confirmer sur les annonces" },
  editorial: { label: "Avis éditorial", cls: "bg-mist text-slate", title: "Jugement d'expert CarWise basé sur des retours publiés — pas une statistique" },
};
export function Provenance({ kind }: { kind: Prov }) {
  const p = PROV[kind];
  return <span title={p.title} className={`inline-flex items-center rounded-full px-2 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide ${p.cls}`}>{p.label}</span>;
}

/** Neutral vector silhouettes per body type (placeholder for licensed studio imagery). */
export function CarSilhouette({ body, className = "" }: { body: BodyType; className?: string }) {
  const paths: Record<BodyType, string> = {
    citadine: "M30 70 L40 50 Q48 36 66 34 L120 32 Q138 32 150 46 L162 58 Q178 60 184 66 L186 74 L30 74 Z",
    compacte: "M22 70 L34 52 Q44 38 66 35 L124 33 Q144 33 158 46 L172 58 Q190 60 196 66 L198 74 L22 74 Z",
    break: "M18 70 L30 52 Q40 36 62 35 L168 33 Q176 34 180 44 L186 58 Q198 61 200 66 L202 74 L18 74 Z",
    berline: "M14 70 L28 56 Q48 40 74 37 L120 35 Q142 36 160 50 L178 58 Q198 61 204 66 L206 74 L14 74 Z",
    suv: "M20 72 L24 50 Q32 30 56 28 L158 27 Q172 28 180 42 L188 54 Q200 57 202 64 L203 76 L20 76 Z",
    monospace: "M18 72 L22 46 Q28 24 56 22 L150 22 Q170 24 182 42 L192 56 Q200 59 202 64 L203 76 L18 76 Z",
  };
  return (
    <svg viewBox="0 0 220 96" className={className} aria-hidden="true">
      <ellipse cx="110" cy="86" rx="92" ry="5" fill="currentColor" opacity=".08" />
      <path d={paths[body]} fill="currentColor" opacity=".9" />
      <path d={paths[body]} fill="url(#shine)" />
      <circle cx="60" cy="76" r="12" fill="var(--paper)" /><circle cx="60" cy="76" r="8" fill="currentColor" />
      <circle cx="162" cy="76" r="12" fill="var(--paper)" /><circle cx="162" cy="76" r="8" fill="currentColor" />
      <defs><linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
    </svg>
  );
}

export function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</section>;
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <Section className="pt-8 pb-5 sm:pt-16 sm:pb-6">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="font-display mt-2 max-w-3xl text-[1.9rem] font-bold leading-tight sm:text-5xl">{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-base text-slate sm:mt-4 sm:text-lg">{intro}</p>}
    </Section>
  );
}
