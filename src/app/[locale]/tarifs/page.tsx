import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui";
import { CheckoutButton } from "@/components/CheckoutButton";
import { LeadForm } from "@/components/LeadForm";

export const metadata: Metadata = { title: "Tarifs", description: "Conseiller gratuit, rapport complet à CHF 14.90, Pass Acheteur 60 jours à CHF 29. Sans abonnement." };

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { locale } = await params;
  const q = await searchParams;
  const plans = [
    { name: "Gratuit", price: "CHF 0", note: "pour toujours", features: ["Conseiller et top 5 personnalisé", "CarWise Score détaillé et pondération ajustable", "Calculateur de coût total", "Comparateur de 2 voitures", "Checklist avant achat", "3 analyses « Bonne affaire ? »"], cta: <Link href={`/${locale}/conseiller`} className="btn btn-ghost w-full">Commencer</Link> },
    { name: "Rapport complet", price: "CHF 14.90", note: "paiement unique", highlight: true, features: ["Tout le gratuit", "Analyse approfondie de vos 5 modèles", "Versions, options et millésimes à cibler", "Faiblesses connues et coûts de réparation typiques", "Stratégie d'achat et de négociation", "Checklist d'inspection imprimable (PDF)"], cta: <CheckoutButton plan="report" className="btn btn-signal w-full" /> },
    { name: "Pass Acheteur", price: "CHF 29", note: "60 jours · sans renouvellement", features: ["Tout le rapport complet", "Analyses d'annonces illimitées", "Scripts de négociation personnalisés", "Comparaisons illimitées", "Inspection à tarif partenaire", "Support par e-mail"], cta: <CheckoutButton plan="pass" className="btn btn-primary w-full" /> },
  ];
  return (
    <>
      <PageHeader eyebrow="Tarifs" title="Moins cher qu'un plein. Plus utile qu'une heure sur les annonces." intro="Pas d'abonnement : on achète une voiture tous les 5 à 7 ans, pas tous les mois." />
      {q.paiement === "ok" && <Section><p className="rounded-xl bg-signal-soft p-4 font-semibold text-signal">Paiement confirmé, merci ! Votre rapport vous sera envoyé par e-mail.</p></Section>}
      <Section className="mt-4 grid gap-5 lg:grid-cols-3">
        {plans.map((p) => (
          <div key={p.name} className={`card flex flex-col p-7 ${p.highlight ? "ring-2 ring-signal" : ""}`}>
            {p.highlight && <span className="mb-3 self-start rounded-full bg-signal-soft px-2.5 py-0.5 text-xs font-semibold text-signal">Le plus choisi</span>}
            <h2 className="font-display text-xl font-bold">{p.name}</h2>
            <p className="font-display tnum mt-3 text-4xl font-bold">{p.price}</p>
            <p className="text-sm text-slate">{p.note}</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><span className="text-signal">✓</span>{f}</li>)}</ul>
            <div className="mt-8">{p.cta}</div>
          </div>
        ))}
      </Section>
      <Section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Inspection avant achat</h2>
          <p className="mt-2 text-sm text-slate">Réservée via CarWise auprès d&apos;un garage indépendant partenaire. Le prix est fixé par le garage et confirmé avant toute intervention. CarWise peut percevoir une commission de mise en relation, sans surcoût pour vous.</p>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Le paiement en ligne ouvre bientôt</h2>
          <p className="mt-2 text-sm text-slate">Laissez votre e-mail pour recevoir le rapport en priorité.</p>
          <div className="mt-4"><LeadForm type="report" cta="Être prévenu" /></div>
        </div>
      </Section>
    </>
  );
}
