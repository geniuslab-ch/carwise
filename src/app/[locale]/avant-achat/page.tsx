import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { Checklist } from "./Checklist";

export const metadata: Metadata = { title: "Checklist avant d'acheter une voiture d'occasion en Suisse", description: "Permis de circulation, code 178, MFK, carnet d'entretien, essai routier, contrat : la checklist complète avant d'acheter." };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Avant d'acheter" title="La checklist suisse pour ne rien oublier." intro="20 vérifications, de l'annonce à la signature. Votre progression est enregistrée sur cet appareil." />
      <Checklist />
    </>
  );
}
