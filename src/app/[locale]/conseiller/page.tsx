import type { Metadata } from "next";
import { Advisor } from "./Advisor";

export const metadata: Metadata = {
  title: "Trouver ma voiture d'occasion",
  description: "Répondez à 10 questions et recevez les 5 voitures d'occasion les plus intelligentes pour votre budget et votre quotidien.",
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <Advisor locale={locale} />;
}
