import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { bySlug } from "@/data/vehicles";
import { PageHeader } from "@/components/ui";
import { Compare } from "./Compare";

export const metadata: Metadata = { title: "Comparer deux voitures d'occasion", description: "Fiabilité, coût total sur 5 ans, revente et adéquation : comparez deux voitures d'occasion côte à côte." };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams;
  const a = q.a && bySlug(q.a) ? q.a : "toyota-corolla-hybride";
  const b = q.b && bySlug(q.b) ? q.b : a === "vw-golf-7" ? "toyota-corolla-hybride" : "vw-golf-7";
  return (
    <>
      <PageHeader eyebrow="Comparer" title="J'hésite entre deux voitures." intro="Mêmes critères, même kilométrage, même méthode. Le gagnant est expliqué, pas juste annoncé." />
      <Compare initialA={a} initialB={b} />
    </>
  );
}
