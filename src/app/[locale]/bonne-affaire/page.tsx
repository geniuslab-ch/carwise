import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { bySlug } from "@/data/vehicles";
import { PageHeader } from "@/components/ui";
import { DealCheck } from "./DealCheck";

export const metadata: Metadata = { title: "Cette voiture d'occasion est-elle une bonne affaire ?", description: "Vérifiez si le prix d'une annonce est juste, détectez les signaux d'alerte et obtenez des arguments chiffrés pour négocier." };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const m = q.m && bySlug(q.m) ? q.m : "vw-golf-7";
  return (
    <>
      <PageHeader eyebrow="Bonne affaire ? · Assistant de négociation" title="Ce prix est-il juste ?" intro="Recopiez les informations de l'annonce. Vous obtenez un verdict, les signaux d'alerte et un plan de négociation." />
      <DealCheck initialModel={m} />
    </>
  );
}
