import type { MetadataRoute } from "next";
import { vehicles } from "@/data/vehicles";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const pages = ["", "/conseiller", "/bonne-affaire", "/comparer", "/cout-total", "/avant-achat", "/modeles", "/methodologie", "/tarifs", "/partenaires"];
  return [
    ...pages.map((p) => ({ url: `${base}/fr${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...vehicles.map((v) => ({ url: `${base}/fr/modeles/${v.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
