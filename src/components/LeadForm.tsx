"use client";
import { useState } from "react";

export type LeadType = "results_email" | "inspection" | "insurance" | "partner" | "waitlist" | "report";

const CONSENT: Record<LeadType, string> = {
  results_email: "J'accepte de recevoir mes résultats par e-mail. Pas de spam, désinscription en un clic.",
  inspection: "J'accepte que CarWise transmette ma demande à un garage partenaire indépendant de ma région, qui me contactera pour un devis.",
  insurance: "J'accepte que CarWise transmette ma demande à un partenaire d'assurance autorisé, qui me contactera avec une offre.",
  partner: "J'accepte d'être contacté par CarWise au sujet d'un partenariat.",
  waitlist: "J'accepte d'être prévenu par e-mail au lancement.",
  report: "J'accepte de recevoir mon rapport et les informations liées à ma commande par e-mail.",
};

export function LeadForm({ type, context, cta = "Envoyer", withPhone = false, withRegion = false, withCompany = false }: {
  type: LeadType; context?: Record<string, unknown>; cta?: string; withPhone?: boolean; withRegion?: boolean; withCompany?: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, consent: fd.get("consent") === "on", ...Object.fromEntries(fd.entries()), context }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Erreur");
      setState("ok");
    } catch (e) {
      setErr((e as Error).message);
      setState("error");
    }
  }

  if (state === "ok") return <p className="rounded-xl bg-signal-soft p-4 text-sm font-medium text-signal">Merci ! C&apos;est bien reçu. Nous revenons vers vous rapidement.</p>;

  return (
    <form onSubmit={submit} className="grid gap-3">
      {withCompany && <label className="field">Entreprise<input className="input" name="company" required /></label>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">Prénom<input className="input" name="name" autoComplete="given-name" /></label>
        <label className="field">E-mail<input className="input" name="email" type="email" required autoComplete="email" /></label>
      </div>
      {(withPhone || withRegion) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {withPhone && <label className="field">Téléphone (optionnel)<input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" /></label>}
          {withRegion && (
            <label className="field">Canton
              <select className="input" name="canton" defaultValue="VD">
                {["VD", "GE", "FR", "NE", "VS", "JU", "BE (Jura bernois)"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      <label className="flex items-start gap-2 text-xs text-slate">
        <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--signal)]" />
        <span>{CONSENT[type]} Données traitées selon la nLPD suisse.</span>
      </label>
      <button className="btn btn-primary w-full sm:w-auto" disabled={state === "sending"}>{state === "sending" ? "Envoi…" : cta}</button>
      {state === "error" && <p className="text-sm text-rust">{err}</p>}
    </form>
  );
}
