import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { bySlug } from "@/data/vehicles";
import { PageHeader } from "@/components/ui";
import { Tco } from "./Tco";

export const metadata: Metadata = { title: "Calculateur du coût total d'une voiture d'occasion", description: "Dépréciation, carburant, assurance, impôt cantonal, entretien, MFK : le vrai coût de votre voiture sur 3 ou 5 ans en Suisse." };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const m = q.m && bySlug(q.m) ? q.m : "toyota-corolla-hybride";
  return (
    <>
      <PageHeader eyebrow="Coût total de possession" title="Combien cette voiture va-t-elle vraiment vous coûter ?" intro="Le prix d'achat n'est que la partie visible. Voici tout le reste, en francs suisses." />
      <Tco init={{ m, y: Number(q.y) || 2021, p: q.p ? Number(q.p) : undefined, km: Number(q.km) || 15000 }} />
    </>
  );
}
