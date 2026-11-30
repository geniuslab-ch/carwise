import { NextResponse } from "next/server";

/**
 * Stripe Checkout Session (CHF). Uses the REST API directly (no SDK dependency).
 * Payment methods (cards, TWINT, Apple/Google Pay) are controlled from the Stripe Dashboard
 * via dynamic payment methods — no hard-coded list here.
 * Not configured → 501 so the UI can fall back to the waitlist.
 */
const PLANS = {
  report: { name: "CarWise — Rapport complet", amount: 1490, description: "Analyse détaillée de votre top 5, stratégie d'achat et de négociation (PDF)." },
  pass: { name: "CarWise — Pass Acheteur 60 jours", amount: 2900, description: "Analyses d'annonces illimitées, scripts de négociation, inspection à tarif partenaire." },
} as const;

export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return NextResponse.json({ error: "Paiement non configuré" }, { status: 501 });

  const { plan, context } = await req.json().catch(() => ({}));
  const p = PLANS[plan as keyof typeof PLANS];
  if (!p) return NextResponse.json({ error: "Offre inconnue" }, { status: 400 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const form = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "chf",
    "line_items[0][price_data][unit_amount]": String(p.amount),
    "line_items[0][price_data][product_data][name]": p.name,
    "line_items[0][price_data][product_data][description]": p.description,
    success_url: `${origin}/fr/tarifs?paiement=ok&session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/fr/tarifs?paiement=annule`,
    locale: "fr",
    "metadata[plan]": plan,
    "metadata[context]": JSON.stringify(context ?? {}).slice(0, 480),
  });

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const j = await res.json();
  if (!res.ok) return NextResponse.json({ error: j.error?.message ?? "Erreur de paiement" }, { status: 502 });
  return NextResponse.json({ url: j.url });
}
