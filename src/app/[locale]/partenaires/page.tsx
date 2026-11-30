import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";

export const metadata: Metadata = { title: "Garages, assureurs et partenaires", description: "Recevez des acheteurs qualifiés : inspections avant achat, assurance et, bientôt, prospects pour concessionnaires." };

export default function Page() {
  const offers = [
    { t: "Garages indépendants", d: "Recevez des demandes d'inspection avant achat d'acheteurs prêts à acheter. Vous fixez votre tarif, et vous ne payez qu'une commission par inspection réalisée.", tag: "Ouvert · VD, GE, FR, NE" },
    { t: "Assureurs et courtiers autorisés", d: "Prospects consentants au moment exact où ils ont besoin d'une police : modèle, année, canton et date d'achat connus.", tag: "Ouvert" },
    { t: "Concessionnaires", d: "Acheteurs qualifiés dont le top 5 correspond à votre stock. Placement toujours signalé comme partenaire, et jamais dans le classement.", tag: "Pilote 2027" },
    { t: "Plateformes d'annonces", d: "Trafic à très forte intention : nos utilisateurs savent quel modèle, quelle année et quel prix chercher.", tag: "Discussions" },
  ];
  return (
    <>
      <PageHeader eyebrow="Partenaires" title="Des acheteurs qui savent déjà ce qu'ils veulent." intro="CarWise intervient au moment de la décision. Nos partenaires reçoivent des demandes qualifiées, consenties et transparentes." />
      <Section className="grid gap-4 md:grid-cols-2">
        {offers.map((o) => (
          <div key={o.t} className="card p-6">
            <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-slate">{o.tag}</span>
            <h2 className="font-display mt-3 text-xl font-bold">{o.t}</h2>
            <p className="mt-2 text-sm text-slate">{o.d}</p>
          </div>
        ))}
      </Section>
      <Section className="mt-10">
        <div className="card grid gap-8 p-6 sm:p-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Notre règle d&apos;or</h2>
            <p className="mt-3 text-slate">Aucun partenaire ne peut payer pour modifier une recommandation. C&apos;est ce qui rend nos utilisateurs confiants, et donc nos demandes qualifiées.</p>
          </div>
          <LeadForm type="partner" withCompany withPhone withRegion cta="Devenir partenaire" />
        </div>
      </Section>
    </>
  );
}
