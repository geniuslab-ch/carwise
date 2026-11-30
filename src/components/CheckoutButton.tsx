"use client";
import { useState } from "react";

export function CheckoutButton({ plan, context, className = "btn btn-signal", label }: { plan: "report" | "pass"; context?: Record<string, unknown>; className?: string; label?: string }) {
  const [state, setState] = useState<"idle" | "loading" | "unavailable">("idle");
  async function go() {
    setState("loading");
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, context }) });
      const j = await res.json();
      if (j.url) { window.location.href = j.url; return; }
      setState("unavailable");
    } catch {
      setState("unavailable");
    }
  }
  return (
    <div>
      <button className={className} onClick={go} disabled={state === "loading"}>
        {state === "loading" ? "Redirection…" : label ?? (plan === "report" ? "Obtenir mon rapport · CHF 14.90" : "Activer le Pass · CHF 29")}
      </button>
      {state === "unavailable" && <p className="mt-2 text-xs opacity-80">Le paiement en ligne ouvre bientôt. Laissez votre e-mail ci-dessous pour être servi en priorité.</p>}
      <p className="mt-2 text-xs opacity-60">Carte, TWINT, Apple Pay · paiement sécurisé par Stripe</p>
    </div>
  );
}
