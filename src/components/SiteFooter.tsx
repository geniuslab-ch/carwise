import Link from "next/link";
import { Logo } from "./Logo";
import { href } from "@/lib/i18n";
import { DATA_VERSION } from "@/data/vehicles";

export function SiteFooter({ locale }: { locale: string }) {
  const cols = [
    { title: "Outils", links: [["/conseiller", "Trouver ma voiture"], ["/bonne-affaire", "Bonne affaire ?"], ["/comparer", "Comparer deux voitures"], ["/cout-total", "Coût total de possession"], ["/avant-achat", "Checklist avant achat"], ["/mecanicien-ia", "Mécanicien IA (bientôt)"]] },
    { title: "Ressources", links: [["/modeles", "Guides modèles"], ["/methodologie", "Méthodologie du score"], ["/tarifs", "Tarifs"]] },
    { title: "Entreprise", links: [["/partenaires", "Garages & partenaires"], ["/methodologie#independance", "Notre indépendance"]] },
  ];
  return (
    <footer className="mt-16 border-t border-mist pb-24 sm:mt-24 sm:pb-0">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10 md:py-14">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-slate">Le conseiller indépendant qui vous aide à acheter la bonne voiture d&apos;occasion en Suisse. Aucun concessionnaire ne peut acheter un classement.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="eyebrow">{c.title}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {c.links.map(([p, l]) => <li key={p}><Link className="inline-block py-1.5 text-slate hover:text-ink" href={href(locale, p)}>{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-mist">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate sm:px-6 space-y-2">
          <p>Les scores, prix et coûts affichés sont des <strong>estimations</strong> issues d&apos;un modèle transparent et d&apos;avis éditoriaux (jeu de données {DATA_VERSION}). Ils ne constituent ni une offre, ni une garantie, ni un conseil financier. Faites toujours inspecter un véhicule avant l&apos;achat.</p>
          <p>© {new Date().getFullYear()} CarWise · Fait en Suisse romande · AutoScout24, Comparis et les marques citées appartiennent à leurs propriétaires respectifs ; CarWise n&apos;est affilié à aucun d&apos;eux.</p>
        </div>
      </div>
    </footer>
  );
}
