import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui";
import { LeadForm } from "@/components/LeadForm";

export const metadata: Metadata = { title: "Mécanicien IA (bientôt)", description: "Décrivez un symptôme ou importez un rapport d'inspection : risques, urgence et fourchette de coût de réparation." };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Bientôt" title="Mécanicien IA : un deuxième avis avant de payer." intro="Décrivez un bruit, un voyant ou importez le rapport d'inspection du garage. Vous obtenez le niveau d'urgence, les causes probables et une fourchette de coût en CHF." />
      <Section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Comment ce sera construit</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate">
            <li>• Une base structurée de pannes connues par modèle et par moteur, avec des fourchettes de coût vérifiées par nos garages partenaires.</li>
            <li>• L&apos;IA sert à comprendre votre description et à l&apos;associer à cette base. Elle n&apos;invente pas de prix.</li>
            <li>• Chaque réponse indique son niveau de confiance et recommande un diagnostic professionnel en cas de doute.</li>
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Être prévenu du lancement</h2>
          <div className="mt-4"><LeadForm type="waitlist" cta="Rejoindre la liste" context={{ feature: "ai_mechanic" }} /></div>
        </div>
      </Section>
    </>
  );
}
