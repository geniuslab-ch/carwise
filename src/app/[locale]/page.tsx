import Link from "next/link";
import { href } from "@/lib/i18n";
import { recommend, CRITERIA, DEFAULT_WEIGHTS } from "@/lib/scoring";
import { DEFAULT_PROFILE } from "@/lib/profile";
import { chf } from "@/lib/pricing";
import { Bar, CarSilhouette, Provenance, ScoreRing, Section } from "@/components/ui";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const sample = recommend({ ...DEFAULT_PROFILE, budget: 18000, priorities: ["fiabilite", "couts"] }).results;
  const top = sample[0];

  const tools = [
    { path: "/bonne-affaire", t: "Bonne affaire ?", d: "Entrez le prix d'une annonce : verdict, signaux d'alerte et arguments chiffrés pour négocier.", tag: "Le plus utilisé" },
    { path: "/comparer", t: "Comparer deux voitures", d: "Fiabilité, coûts, revente et adéquation, côte à côte, avec un gagnant expliqué." },
    { path: "/cout-total", t: "Coût total sur 3 ou 5 ans", d: "Dépréciation, carburant, assurance, impôt cantonal, entretien, MFK. Le vrai prix." },
    { path: "/avant-achat", t: "Checklist avant achat", d: "Permis de circulation, code 178, MFK, carnet d'entretien : rien d'oublié." },
    { path: "/modeles", t: "Guides modèles", d: "Les bonnes années, les moteurs à éviter et les points à inspecter, modèle par modèle." },
    { path: "/mecanicien-ia", t: "Mécanicien IA", d: "Décrivez un symptôme ou un rapport d'inspection, obtenez une fourchette de coût.", tag: "Bientôt" },
  ];

  const faqs = [
    ["CarWise vend-il des voitures ?", "Non. Nous ne vendons ni n'annonçons de voitures. Nous vous disons quoi chercher, puis vous renvoyons vers les annonces des plateformes existantes."],
    ["Les concessionnaires peuvent-ils payer pour être mieux classés ?", "Jamais. Le classement est calculé par une formule publique. Les offres partenaires apparaissent séparément, après la recommandation, et sont toujours signalées."],
    ["D'où viennent vos données ?", "Notre version actuelle combine un modèle de prix transparent et des avis éditoriaux basés sur des retours publiés (rapports de pannes, rappels, retours de propriétaires). Chaque donnée affiche sa provenance : Vérifié, Estimation ou Avis éditorial."],
    ["Est-ce gratuit ?", "Le conseiller, le top 5 et les outils de base sont gratuits. Le rapport détaillé (CHF 14.90) et le Pass Acheteur (CHF 29 pour 60 jours) financent notre indépendance."],
  ];

  return (
    <>
      {/* HERO */}
      <Section className="grid items-center gap-10 pt-8 pb-10 sm:gap-12 sm:pt-20 sm:pb-16 lg:grid-cols-[1.15fr_1fr]">
        <div className="rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-mist bg-card px-3 py-1 text-xs font-semibold text-slate">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Conseiller indépendant · Suisse romande
          </p>
          <h1 className="font-display mt-5 text-[2.35rem] font-bold leading-[1.04] sm:mt-6 sm:text-6xl">
            La bonne voiture d&apos;occasion.<br /><span className="text-signal">Au bon prix.</span> Sans mauvaise surprise.
          </h1>
          <p className="mt-5 max-w-xl text-base text-slate sm:mt-6 sm:text-lg">
            Dites-nous votre budget et votre quotidien. En 90 secondes, CarWise analyse fiabilité, coûts réels et dépréciation, et vous recommande les 5 voitures les plus intelligentes pour vous, en expliquant pourquoi.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={href(locale, "/conseiller")} className="btn btn-signal !px-7 !py-4 text-base">Trouver ma voiture →</Link>
            <Link href={href(locale, "/bonne-affaire")} className="btn btn-ghost !px-7 !py-4 text-base">J&apos;ai trouvé une annonce</Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate">
            <li>✓ Gratuit, sans inscription</li><li>✓ Prix en CHF, réalité suisse</li><li>✓ Aucun classement payé</li>
          </ul>
        </div>

        {top && (
          <div className="relative rise" style={{ animationDelay: ".1s" }}>
            <div className="absolute -inset-6 -z-10 hidden rounded-[2rem] sm:block bg-gradient-to-br from-signal-soft to-transparent blur-2xl" />
            <div className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate">
                <span>Exemple · budget CHF 18’000 · 15’000 km/an · mixte</span>
                <span className="rounded-full bg-signal-soft px-2 py-0.5 font-semibold text-signal">#1</span>
              </div>
              <div className="mt-4 flex items-center gap-5">
                <ScoreRing score={top.overall} size={88} />
                <div>
                  <p className="font-display text-2xl font-bold">{top.vehicle.make} {top.vehicle.model}</p>
                  <p className="text-sm text-slate">{top.yearRange[0]}–{top.yearRange[1]} · {top.vehicle.engine}</p>
                  <p className="mt-1 text-sm font-semibold tnum">{chf(top.priceRange[0])} – {chf(top.priceRange[1])} <Provenance kind="estimation" /></p>
                </div>
              </div>
              <CarSilhouette body={top.vehicle.body} className="mx-auto my-3 h-20 text-ink-2" />
              <div className="space-y-2.5">
                {CRITERIA.map((c) => <Bar key={c.key} label={c.short} value={top.scores[c.key]} />)}
              </div>
              <p className="mt-4 rounded-xl bg-paper p-3 text-sm"><strong>Pourquoi :</strong> {top.reasons[0]}</p>
            </div>
            <div className="card absolute -bottom-6 -left-4 hidden items-center gap-3 px-4 py-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-rust-soft text-rust font-bold">!</span>
              <div className="text-sm"><p className="font-semibold">Moteur à éviter détecté</p><p className="text-slate text-xs">1.2 PureTech : courroie « humide »</p></div>
            </div>
          </div>
        )}
      </Section>

      {/* PROBLEM */}
      <Section className="py-10 sm:py-16">
        <div className="grid gap-6 rounded-3xl bg-ink p-6 text-on-ink sm:rounded-[2rem] sm:p-12 md:grid-cols-3">
          <div className="md:col-span-1">
            <p className="eyebrow !text-on-ink/60">Le problème</p>
            <h2 className="font-display mt-2 text-3xl font-bold">Des milliers d&apos;annonces. Aucune réponse à la seule vraie question.</h2>
          </div>
          {[
            ["Les plateformes vous montrent des voitures.", "Elles ne vous disent pas laquelle acheter, ni quel moteur fuir. Elles sont payées par les vendeurs."],
            ["Le prix d'achat n'est que le début.", "Sur 5 ans, dépréciation, assurance, entretien et réparations peuvent dépasser le prix d'achat. Une mauvaise motorisation coûte souvent des milliers de francs."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl bg-white/5 p-6">
              <p className="font-semibold">{t}</p><p className="mt-2 text-sm opacity-70">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section className="py-8 sm:py-12">
        <p className="eyebrow">Comment ça marche</p>
        <h2 className="font-display mt-2 text-[1.75rem] leading-tight font-bold sm:text-4xl">Votre expert automobile personnel, en 3 étapes.</h2>
        <div className="mt-6 grid gap-3 sm:mt-10 sm:gap-5 md:grid-cols-3">
          {[
            ["01", "Dites-nous ce dont vous avez besoin", "Budget, trajets, famille, montagne, priorités. Une conversation, pas un formulaire."],
            ["02", "Nous analysons le marché", "Fiabilité moteur et boîte, coût total, dépréciation, prix réalistes, rappels et faiblesses connues."],
            ["03", "Recevez votre top 5 expliqué", "Années à viser, moteur à choisir, kilométrage idéal, prix juste, points à inspecter, puis les annonces."],
          ].map(([n, t, d]) => (
            <div key={n} className="card p-6">
              <span className="font-display tnum text-sm font-bold text-signal">{n}</span>
              <h3 className="font-display mt-3 text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-slate">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* SCORE */}
      <Section className="py-10 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Le CarWise Score</p>
            <h2 className="font-display mt-2 text-[1.75rem] leading-tight font-bold sm:text-4xl">Un score sur 100. Une formule publique.</h2>
            <p className="mt-4 text-lg text-slate">Nous ne recommandons pas la voiture la plus chère ou la plus prestigieuse, mais l&apos;achat le plus intelligent. Six critères, pondérés selon <em>vos</em> priorités, et vous pouvez ajuster chaque poids.</p>
            <Link href={href(locale, "/methodologie")} className="btn btn-ghost mt-6">Lire la méthodologie</Link>
          </div>
          <div className="card p-6 space-y-4">
            {CRITERIA.map((c) => (
              <div key={c.key}>
                <div className="flex items-baseline justify-between"><span className="font-semibold">{c.label}</span><span className="tnum text-sm text-slate">{DEFAULT_WEIGHTS[c.key]}%</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-signal" style={{ width: `${DEFAULT_WEIGHTS[c.key] * 4}%` }} /></div>
                <p className="mt-1 text-xs text-slate">{c.help}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* TOOLS */}
      <Section className="py-8 sm:py-12">
        <p className="eyebrow">Les outils</p>
        <h2 className="font-display mt-2 text-[1.75rem] leading-tight font-bold sm:text-4xl">De l&apos;hésitation à la poignée de main.</h2>
        <div className="mt-6 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.path} href={href(locale, t.path)} className="card group p-6 transition-transform hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">{t.t}</h3>
                {t.tag && <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${t.tag === "Bientôt" ? "bg-mist text-slate" : "bg-signal-soft text-signal"}`}>{t.tag}</span>}
              </div>
              <p className="mt-2 text-sm text-slate">{t.d}</p>
              <span className="mt-4 inline-block text-sm font-semibold group-hover:text-signal">Ouvrir →</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* INDEPENDENCE */}
      <Section className="py-10 sm:py-16">
        <div id="independance" className="grid gap-8 rounded-3xl border border-mist bg-card p-6 sm:rounded-[2rem] sm:p-12 md:grid-cols-2">
          <div>
            <p className="eyebrow">Notre engagement</p>
            <h2 className="font-display mt-2 text-3xl font-bold">Nous travaillons pour vous. Seulement pour vous.</h2>
          </div>
          <ul className="space-y-3">
            {["Aucun vendeur ne peut acheter une place dans votre classement.", "Chaque chiffre indique sa provenance : vérifié, estimé ou éditorial.", "Nous n'inventons jamais d'annonce ni de prix de marché.", "Nous vous dirons aussi quand NE PAS acheter."].map((x) => (
              <li key={x} className="flex gap-3"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-signal text-[0.7rem] text-white">✓</span><span>{x}</span></li>
            ))}
          </ul>
        </div>
      </Section>

      {/* PRICING TEASER */}
      <Section className="py-8 sm:py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Gratuit", "CHF 0", "Conseiller, top 5, coût total, checklist."],
            ["Rapport complet", "CHF 14.90", "Analyse détaillée de votre top 5, stratégie d'achat et de négociation, PDF à emporter."],
            ["Pass Acheteur", "CHF 29", "60 jours d'analyses d'annonces illimitées, scripts de négociation et inspection à tarif partenaire."],
          ].map(([t, p, d], i) => (
            <div key={t} className={`card p-6 ${i === 1 ? "ring-2 ring-signal" : ""}`}>
              <p className="font-semibold">{t}</p>
              <p className="font-display tnum mt-2 text-3xl font-bold">{p}</p>
              <p className="mt-2 text-sm text-slate">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm"><Link className="font-semibold underline underline-offset-4" href={href(locale, "/tarifs")}>Voir le détail des offres</Link></p>
      </Section>

      {/* FAQ */}
      <Section className="py-8 sm:py-12">
        <h2 className="font-display text-3xl font-bold">Questions fréquentes</h2>
        <div className="mt-6 divide-y divide-mist rounded-2xl border border-mist bg-card">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{q}<span className="text-slate transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-slate">{a}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }) }} />
      </Section>

      {/* FINAL CTA */}
      <Section className="py-10 sm:py-16">
        <div className="rounded-3xl bg-signal p-7 text-center text-white sm:rounded-[2rem] sm:p-16">
          <h2 className="font-display text-3xl font-bold sm:text-5xl">Prêt à acheter malin ?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg opacity-90">90 secondes de questions. Des milliers de francs d&apos;erreurs évitées.</p>
          <Link href={href(locale, "/conseiller")} className="btn mt-8 w-full bg-white !py-4 text-base text-[#0b1220] sm:w-auto sm:!px-8">Commencer gratuitement →</Link>
        </div>
      </Section>
    </>
  );
}
