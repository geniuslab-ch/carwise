import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { profileFromQuery } from "@/lib/profile";
import { Results } from "./Results";

export const metadata: Metadata = { title: "Vos recommandations", robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale } = await params;
  const profile = profileFromQuery(await searchParams);
  return <Results profile={profile} locale={locale} />;
}
