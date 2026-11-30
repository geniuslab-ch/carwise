# CarWise — Business Strategy, MVP Scope & Plan

> **One question:** *"What is the best used car I can buy for my money?"*
> CarWise is the independent decision layer between the buyer and the marketplace. We don't list cars. We tell you which car to look for, which version to avoid, what it will really cost you, and how much to pay.

**Status of the facts in this document.** Market figures, competitor details and regulatory points come from general industry knowledge as of late 2026. They were **not** checked against live sources for this draft. Anything marked **[verify]** has to be confirmed before you spend money on it. Every financial number is an assumption that the validation phase has to replace with measured data.

---

## 0. The investor's verdict first (read this before anything else)

I'd invest my own money in this only under three conditions. Here is why.

**What's genuinely strong**
- **The pain is real and expensive.** In Switzerland a used car is usually a CHF 10–40k purchase. Buyers make it with almost no independent help. Picking a bad engine (a 1.2 PureTech with a wet belt, an early DSG7, a battery-rental Zoe) easily costs CHF 3–8k in avoidable repairs or lost resale value.
- **Nobody in Romandie owns the "which car should I buy?" moment.** AutoScout24 owns "find a car". Comparis owns "compare insurance". The decision before either of those is unowned. That decision is also where the search intent is: "meilleure voiture d'occasion fiable", "Yaris hybride occasion problème", "quelle SUV occasion 20000 CHF".
- **The search lead is worth more than the traffic.** Someone who has finished the advisor has already shared budget, category, timing and region. That is the most valuable lead an insurer, a garage or a dealer can get.

**What could kill it (the honest weaknesses)**
1. **Purchase frequency.** People buy a used car every 4–7 years, so there's no natural retention. **Consumer subscriptions are a weak model here.** Each user has to be monetized within a roughly 2–8 week buying window. That's why the plan below uses a time-limited *Pass*, not a monthly subscription.
2. **Data dependency (the biggest risk).** Reliability data (TÜV Report, ADAC Pannenstatistik, Dekra, Consumer Reports) and valuation data (Eurotax/Autovista, AutoScout24 market data) are **proprietary and licensed**. You can't scrape them. AutoScout24's terms forbid scraping, and there is **no public listing API**. Without data, CarWise is "an opinion with a nice UI". Mitigation: (a) launch with a transparent *editorial* dataset that is clearly labelled as such, (b) build our own data from user-submitted inspection reports and deal checks, (c) negotiate data licences once there's traction.
3. **Small market.** Romandie has roughly 2.1M residents and maybe **~180–220k used-car ownership changes per year [verify: ASTRA/OFS ownership-change statistics]**. A 2–3% share of buyers using CarWise means ~5k buyers/year. That's a solid niche business, not a unicorn, until German-speaking Switzerland opens.
4. **Trust vs. monetization conflict.** If dealers pay us, users will ask whether the ranking is bought. **Rule: no money ever changes the ranking.** Paid placement only appears *after* the recommendation and is labelled "Partenaire". This is both an ethical and a commercial moat.
5. **Gatekeepers can copy us.** AutoScout24 (SMG Swiss Marketplace Group) could build a "recommend me a car" feature. Our defence is independence and Romandie-first content depth. A marketplace can't credibly tell users "don't buy this model". We can.
6. **Regulation on financing and insurance.** Credit intermediation falls under the Consumer Credit Act (LCC/KKG), which requires cantonal authorization for credit intermediaries [verify]. Insurance intermediation requires FINMA registration for non-tied intermediaries under the revised ISA (in force since 2024) [verify]. **We sell qualified *leads* to licensed partners, not intermediation.** Lawyer review is needed before go-live.

**My three conditions to invest**
1. Validate **willingness to pay** before writing more code: 1,000 advisor completions and ≥1.5% buying a CHF 14.90 report.
2. Sign **2 inspection garages + 1 insurance partner** in Lausanne/Geneva in the first 90 days.
3. Keep burn under **CHF 5k/month** until month 9, with no hires and SEO-led growth.

---

## 1. Business concept

| | |
|---|---|
| **Product** | A free personal used-car advisor. A conversational questionnaire produces 5 ranked models with a transparent **CarWise Score /100**. Tools: "Bonne affaire ?" deal check with negotiation arguments, a 3/5-year total-cost calculator, model comparison, a Swiss pre-purchase checklist. |
| **Target customer (beachhead)** | Romands aged 25–55 buying a **CHF 8k–40k** used car, often a first family car, a second car, or a replacement after a breakdown. They're anxious about getting ripped off and don't have a "car friend". |
| **Promise** | "Un expert automobile indépendant, qui travaille uniquement pour vous." |
| **How we make money** | We only earn money *around* the decision, never *on* it: paid reports and a buyer pass, referral fees for inspections and insurance, and later dealer leads, financing leads and marketplace partnerships. |
| **Moat over time** | Proprietary Swiss data, including deal-check prices, inspection outcomes and real ownership costs reported by users. Add to that brand trust and Romandie-native content. |

---

## 2. Competitive analysis

| Player | What they do well | What they fail to do | Our opportunity |
|---|---|---|---|
| **AutoScout24.ch** (SMG) | Largest Swiss inventory. Price evaluation badge on listings. Strong brand and SEO. | They're a marketplace paid by sellers and dealers, so they won't tell you "avoid this engine". The search starts from *a car you already chose*. Their price badge doesn't say whether the car is *right for you*. | Sit **before** AutoScout24. Send them buyers who know exactly what to search for. That makes us a natural **partner**, not a competitor. |
| **Comparis.ch** | Trusted Swiss comparison brand. Car insurance comparison. Car listing aggregation and valuation tools [verify current scope]. | Breadth over depth. No personal recommendation. Thin on reliability and engine-level advice. | Depth on "which model/engine/year". Possibly a **partner** for insurance leads. |
| **carVertical** | VIN history reports (odometer, damage, theft) from many EU sources. Pay-per-report model proves consumers pay roughly €15–30 [verify CH pricing]. | Swiss coverage is weak (Swiss registers aren't open). It's history-only, not "which car should I buy". | Shows that **pay-per-report works**. Partner or affiliate for VIN checks on imported cars. |
| **Consumer Reports** (US) | Gold-standard reliability surveys plus a recommendation brand. | US-only models and market. Paywall. Not localized. | Proves the **trust-based paid recommendation** model. Build the European/Swiss equivalent. |
| **Edmunds** (US) | True Cost to Own®, expert reviews, massive SEO. | US only. Ad- and dealer-lead funded. | Copy the **TCO angle** with Swiss inputs: cantonal tax, MFK, CHF insurance. |
| **Carwow** (UK/DE/ES) | Lead-gen marketplace for *new* cars and "sell your car". Excellent YouTube. | Not in Switzerland. Focused on new cars and dealer-funded. Not advice for used-car buyers. | Shows that **video plus lead-gen** scales. Our content strategy borrows their YouTube/TikTok playbook. |
| **TCS / ADAC / TÜV** | TCS: trusted Swiss club, technical centres, used-car tests for members [verify offer]. ADAC/TÜV: breakdown and inspection statistics (DE). | They publish data and services but don't turn them into a *personal recommendation*. | TCS is a **potential partner**, not a competitor: inspection referrals and co-branding. TÜV/ADAC are **data licence** candidates. |
| **Generic AI chatbots** (ChatGPT etc.) | Free, conversational, "good enough" answers. | They hallucinate prices and engine codes, don't know the Swiss market, give no accountability and no sourced data. | Our recommendation is **deterministic, transparent and auditable**. The LLM only writes explanations around structured data. Our message: "No made-up numbers." |

**Why would someone use us instead of just browsing AutoScout24?**
Because AutoScout24 answers *"Where is a 2019 Golf?"* We answer *"Should I even buy a Golf? Which engine, which year, what price, and what to check?"* They give you 4,000 results. We give you 5 cars and the reasons behind them.

---

## 3. Differentiated value proposition

**Headline:** *La bonne voiture d'occasion. Au bon prix. Sans mauvaise surprise.*

Four pillars:
1. **Independent.** No dealer can buy a ranking. We publish our methodology.
2. **Transparent score.** CarWise Score /100 with 6 visible sub-scores and weights you can adjust.
3. **Swiss reality.** Prices in CHF, MFK timing, cantonal tax, leasing code 178, winter/4×4 needs, Romand French.
4. **Actionable.** You don't just get a list. You get *which engine, which years, what to inspect, how much to offer*.

---

## 4. Sitemap (MVP = ✅, Phase 2 = ⏳)

```
/                             → redirect to /fr
/fr                           ✅ Home (value prop, how it works, score, tools, pricing, FAQ)
/fr/conseiller                ✅ Conversational questionnaire (10 steps)
/fr/resultats?…               ✅ Top-5 recommendations + adjustable weights + listing links
/fr/modeles                   ✅ Model guide index (SEO hub)
/fr/modeles/[slug]            ✅ Model guide: best years, engines to avoid, inspection, prices (SEO)
/fr/comparer                  ✅ Compare two cars
/fr/cout-total                ✅ 3/5-year ownership cost calculator
/fr/bonne-affaire             ✅ "Is this a good deal?" + negotiation assistant
/fr/avant-achat               ✅ Swiss pre-purchase checklist (interactive)
/fr/methodologie              ✅ Score methodology & data transparency
/fr/tarifs                    ✅ Pricing (Free / Rapport / Pass Acheteur)
/fr/partenaires               ✅ For garages, insurers, dealers (B2B lead capture)
/fr/mecanicien-ia             ⏳ AI mechanic (waitlist in MVP)
/fr/compte                    ⏳ Saved searches, purchased reports (Supabase Auth)
/de/…  /it/…                  ⏳ Same tree, localized slugs (e.g. /de/berater, /it/consulente)
/api/leads                    ✅ Lead capture (Supabase if configured)
/api/checkout                 ✅ Stripe Checkout session (card + TWINT) when keys configured
```

---

## 5. User journeys

**A. "Je ne sais pas quoi acheter" (core, ~70% of traffic)**
SEO article or TikTok → Home → *Trouver ma voiture* → 10 conversational questions (~90 s) → Top 5 with scores → expand #1 → "Voir les annonces" (AutoScout24 deep-link) **or** "Rapport complet CHF 14.90" **or** "Réserver une inspection" → email capture ("recevoir mes résultats").

**B. "J'ai trouvé une annonce" (high intent, highest conversion)**
Google "VW Golf 2017 1.4 TSI bon prix ?" → *Bonne affaire ?* → enters model/year/km/price (+ listing URL for reference) → verdict (good / fair / expensive) + red flags + negotiation script with CHF arguments → **"Faire inspecter avant d'acheter"** (inspection referral, our best lead).

**C. "J'hésite entre deux voitures"**
→ *Comparer* → side-by-side sub-scores and 5-year cost → winner explanation → listing links.

**D. "Combien ça va vraiment me coûter ?"**
→ *Coût total* → breakdown (depreciation, fuel/energy, insurance, tax, service, repairs, MFK) → insurance-quote CTA (insurance lead).

**E. B2B — garage/dealer**
→ *Partenaires* → value prop (pre-qualified buyers, inspection bookings) → contact form → manual onboarding by the founder.

---

## 6. Design system & visual direction

- **Positioning:** fintech calm × automotive precision. Think Revolut/Wise clarity with Porsche-catalogue restraint. **No** chrome gradients, red "PROMO" badges or car-dealer stock smiles.
- **Logo:** a gauge arc (the score) that resolves into a check mark (the right decision). Wordmark "Car**Wise**" in a tight grotesk. Works in one colour and at favicon size.
- **Colour tokens:** Ink `#0B1220` (primary text/brand), Paper `#F6F6F2` (background), Signal green `#12A26B` (score/positive/CTA), Amber `#D98A0B` (caution), Rust `#C2412D` (avoid/risk), Mist `#E7E8E3` (lines), Slate `#5B6372` (secondary text). Dark mode is mirrored.
- **Typography:** *Inter Tight* (display, tight tracking, 600–700) plus *Inter* (UI/body). Tabular numerals for all prices and scores.
- **Components:** score ring (0–100, colour-coded), sub-score bars, recommendation card with expandable detail, data-provenance badges (**Vérifié / Estimation / Avis éditorial**), chat-bubble questionnaire, sticky mobile CTA.
- **Imagery:** clean studio renders on neutral backgrounds. MVP uses consistent vector silhouettes per body type. In production, use a licensed car-render API (e.g. Imagin.studio, paid [verify terms]) or manufacturer press imagery under its editorial terms.
- **Motion:** 150–250 ms ease-out, number count-ups on scores, no parallax gimmicks. Respect `prefers-reduced-motion`.
- **Mobile-first:** 70%+ of Romand car-search traffic is mobile [verify with own analytics]. One question per screen, thumb-reachable CTAs.

---

## 7. Monetization — ranked by priority

Ranking criteria: **time to first franc × margin × independence from partners × trust risk**.

| # | Stream | Who pays | Why they pay | Realistic price | Margin | Difficulty | Partnerships needed | Start |
|---|---|---|---|---|---|---|---|---|
| **1** | **Rapport Premium** (one-off) | Buyer | Peace of mind on a CHF 20k decision: engine/year guidance, issues to check, fair price band, negotiation strategy, PDF to bring to the seller | **CHF 14.90** (test 9.90/19.90) | ~93% (Stripe fees + LLM cents) | Low | None (Stripe; TWINT via Stripe) | M2 |
| **2** | **Inspection referral** | Partner garage / mobile inspector | Pre-sold customers. Inspection tickets are ~CHF 150–250 [verify local prices] | **CHF 25–40 per booked inspection**, or a 15–20% commission | ~100% (pure referral) | Medium (garage sales, booking ops) | 3–5 independent garages in VD/GE, possibly TCS | M3 |
| **3** | **Pass Acheteur** (60-day, *not* a subscription) | Buyer | Unlimited deal checks, comparisons and negotiation scripts while actively shopping | **CHF 29** | ~95% | Low | None | M4 |
| **4** | **Insurance lead** | Insurer or licensed broker | Captured at the exact moment of a new policy. Car insurance CAC is high | **CHF 20–50 per qualified lead** [verify partner rates] | ~100% | Medium. **Regulatory:** we pass consented leads to a FINMA-registered partner and don't advise on policies | Comparis-type platform, broker or direct insurer | M5 |
| **5** | **Dealer subscription / leads** | Dealers (garagistes) | Buyers pre-matched to models in their stock | **CHF 99–249/month** pilot, later per lead CHF 15–40 | ~90% | High (sales cycle, trust risk) | Dealer onboarding. Strict "Partenaire" labelling. **Never affects ranking** | M7 |
| **6** | **Financing lead** | Bank or leasing company | Purchase moment | CHF 30–80 per lead [verify] | High | **High:** LCC/KKG credit-intermediary rules, advertising restrictions (art. 36a LCC) | Licensed lender or broker. Legal review | M8+ |
| **7** | **Marketplace affiliation** | AutoScout24 / others | Highly qualified traffic | CPC/CPL **only if a deal is signed**. **No public CH affiliate programme is known [verify]** | 100% | High (BD with a large incumbent) | Formal partnership. Until then, plain outbound links | M9+ |
| **8** | **Consumer AI subscription** | Buyer | Unlimited assistant | ❌ **Not recommended** at monthly pricing. Low purchase frequency means high churn. Folded into Pass Acheteur | — | — | — | — |

**Why this order:** streams 1–3 need **no gatekeeper** and validate trust *and* willingness to pay. Insurance comes next because it has the highest value per lead. Dealers come last on purpose: they bring the most money but also the biggest risk to credibility.

---

## 8. Financial model (12 months, CHF)

The model is runnable: `node scripts/financial-model.mjs`. Full monthly tables are in [`financial-model-output.md`](./financial-model-output.md).

### Key assumptions (every one to be replaced by measured data)

| Assumption | Conservative | Realistic | Aggressive | Rationale |
|---|---|---|---|---|
| Monthly visitors M1→M12 | 750 → 11.5k | 1.5k → 23k | 3.3k → 50.6k | SEO ramp. Romandie is small, so aggressive requires paid social plus a viral TikTok series |
| Visitors starting the advisor | 18% | 25% | 30% | Advisor is the primary CTA on every page |
| Completion | 45% | 55% | 65% | One question per screen, ~90 s |
| Report purchase / completion | 1.0% | 2.0% | 3.5% | Comparable to freemium report tools [verify carVertical-like benchmarks] |
| Pass purchase / completion | 0.3% | 0.6% | 1.0% | Users with an active search |
| Inspection booked / completion | 0.5% | 1.0% | 1.5% | CHF 35 fee |
| Insurance lead / completion | 1% | 2% | 3% | CHF 30/lead |
| Financing lead / completion | 0 | 0.4% | 0.6% | CHF 50/lead from M8 |
| Paying dealers at M12 | 3 | 8 | 20 | CHF 149/month pilot |
| Marketing spend / month | 500 | 1,500 | 5,000 | Mostly content and social tests |
| Fixed costs / month | ~2.2k (→3.0k from M7 with data licence) | same | same | Hosting/tools 180, AI 60, content 1,500, legal/fiduciary 350, insurance 60, data licence 800 from M7 [verify] |
| Founder salary | excluded in "cash" view. CHF 7k/month in "fully loaded" | | | |

### Results

| | Conservative | Realistic | Aggressive |
|---|---|---|---|
| M12 monthly revenue | CHF 1.1k | **CHF 6.8k** | CHF 30.2k |
| Year-1 revenue | CHF 5.1k | **CHF 30.9k** | CHF 140.5k |
| Year-1 OpEx | CHF 36.7k | CHF 49.0k | CHF 92.5k |
| Cumulative year-1 net (founder unpaid) | –31.5k | **–18.1k** | +48.0k |
| Monthly break-even (founder unpaid) | not reached | **M10** | M6 |
| Monthly break-even (incl. founder salary) | not reached | not reached | M9 |
| Revenue per completed advisor (M12) | CHF 1.19 | CHF 2.15 | CHF 3.06 |
| CAC per paying customer (M12) | CHF 42 | CHF 18 | CHF 11 |

**What this tells an investor**
- The **realistic case is a ramen-profitable side business by month 10** that needs ~CHF 20k of runway. It doesn't support a full-time founder salary in year 1 in Romandie alone.
- **The revenue lever is revenue per completion, not traffic.** Going from CHF 2 to CHF 4 per completion (better report conversion, more inspection bookings, insurance in more funnels) has the same effect as doubling traffic, and costs much less.
- **German-speaking Switzerland is roughly 3× the market.** It's the real path to a salary, which is why the codebase is i18n-ready from day one.
- Swiss VAT (8.1%) applies only above CHF 100k annual turnover. Below that threshold, prices are VAT-free [verify with fiduciary].

---

## 9. Technical architecture

```
Next.js 15 (App Router, TypeScript, RSC)  ──  Vercel (Zurich/Frankfurt edge)
│
├─ app/[locale]/…            i18n routing (fr live; de/it scaffolded)
├─ lib/scoring/engine.ts     Deterministic recommendation engine (pure TS, unit-testable)
├─ lib/costs.ts              TCO model (Swiss inputs: fuel CHF/l, kWh, cantonal tax bands, MFK)
├─ data/vehicles.ts          Versioned vehicle dataset with per-field provenance
├─ app/api/leads             → Supabase (Postgres + RLS) when configured
├─ app/api/checkout          → Stripe Checkout (card, TWINT, Apple/Google Pay)
└─ LLM (Claude)              ONLY to write narrative text from structured JSON. Never to pick cars or invent numbers
```

**Data model (Supabase):** `models`, `generations`, `engines` (with `known_issues[]`, `avoid` flag), `price_observations` (source, date, km, year, price, verified bool), `reliability_signals` (source, licence, metric, value), `leads` (type, consent, payload, partner_id), `reports` (stripe_session_id, input hash, pdf_url), `deal_checks` (anonymized, which becomes our own price dataset). Schema: `supabase/schema.sql`.

**Why the engine isn't an LLM:** rankings must be reproducible, explainable and defensible in a dispute. If a dealer complains, "the formula says 84 because…" is a far better answer than "the model thought so".

**External integrations (what's actually possible):**

| Source | Access reality | Plan |
|---|---|---|
| AutoScout24.ch | No public API. ToS prohibit scraping. Dealer/partner APIs exist under contract [verify] | MVP: plain outbound search links. Later: partnership for listing API and affiliation |
| Comparis | No public API [verify] | BD conversation for insurance leads and data |
| Eurotax / Autovista (valuation) | Commercial licence | Price model in MVP is our transparent depreciation curve, labelled *Estimation*. License once revenue > ~CHF 5k/month |
| TÜV Report / ADAC Pannenstatistik | Published reports, commercial reuse needs a licence | Use for *editorial judgement* with citation. Licence the data for numeric scores |
| ASTRA/OFS, recalls (e.g. ASTRA recall info, KBA/RAPEX for EU) | Public statistics and recall databases [verify CH recall feed format] | Ingest recalls per model |
| Stripe | Supports CHF, TWINT, cards | Checkout Sessions. Fallback: Datatrans/Payrexx (Swiss PSPs) |
| Analytics | | Plausible or PostHog EU (cookie-light, nDSG-friendly) |

**SEO:** statically generated model guides (`/fr/modeles/toyota-yaris-hybride`), JSON-LD (`Product`, `FAQPage`), hreflang fr-CH/de-CH/it-CH, programmatic pages like "meilleures voitures d'occasion à moins de 15 000 CHF" generated from the same engine.

---

## 10. Execution roadmap

**Phase 1 — MVP (weeks 0–6).** This repo: advisor + top 5, deal check + negotiation, TCO, compare, checklist, 25 model guides, lead forms, Stripe report checkout (PDF generated manually by the founder for the first 50 sales, a deliberate *concierge* approach). Legal: T&Cs, nDSG privacy policy, "pas un conseil financier" disclaimers.

**Phase 2 — Validation (weeks 6–14).** Success metrics:
- Completion rate ≥ 50%. "Ces recommandations vous semblent-elles justes ?" ≥ 4/5.
- **≥ 1.5% report purchase** at CHF 14.90 (A/B test 9.90 vs 19.90).
- ≥ 30% of completers click a listing link (proves intent).
- 20 user interviews. 10 founder-led "concierge" buys (help real people buy and record every friction).
- **Kill or pivot signal:** < 0.5% pay after 2,000 completions → pivot to a pure B2B lead model.

**Phase 3 — Monetization (months 3–8).** Order: Report (M2) → Inspection referrals (M3, sign garages in Lausanne, Genève, Fribourg, Neuchâtel) → Pass (M4) → Insurance leads (M5) → Dealers pilot (M7).

**Phase 4 — Growth (months 3–12).**
- **SEO:** 3 articles/week. "Model X occasion: quelle année éviter", "meilleures voitures < CHF 10k/15k/20k", "MFK: que vérifier".
- **TikTok/Instagram Reels:** recurring formats. "J'évalue VOTRE annonce" (users submit AutoScout24 listings and we score them on camera), "Le moteur à éviter", "Prix juste ou arnaque ?".
- **Partnerships:** Romand auto YouTubers/garagistes for co-branded inspection videos, TCS sections, student and expat associations (Geneva expats buy cars on arrival and are a very high-intent segment), relocation agencies.
- **Referral loop:** "Partagez vos résultats" plus a free deal check for the friend.

**Phase 5 — Expansion (month 12+).** German-speaking CH (DE localization, Zurich/Bern garages, roughly 3× the market) → Ticino → Austria/Germany via licensed data (TÜV/ADAC/DAT). B2B data product: sell aggregated "fair price" and reliability insights to insurers and leasing companies.

---

## 11. Top risks & mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Editorial data judged inaccurate | Medium | High | Provenance badges, public methodology, "signaler une erreur", garage advisory panel review |
| Low willingness to pay | Medium | High | Concierge test before building PDF automation. Pivot to B2B leads |
| Marketplace blocks deep links / refuses partnership | Low | Medium | Links are plain search URLs. Diversify (tutti.ch, ricardo, dealer sites) |
| Regulatory issue on insurance/financing leads | Medium | High | Lead-only model via licensed partners. Lawyer review. Explicit consent per partner |
| Liability ("CarWise told me to buy this car and it broke") | Medium | Medium | Clear T&Cs: information, not a guarantee. Always recommend a professional inspection (also our revenue) |
| Incumbent copies the feature | Medium | Medium | Independence positioning plus own data from deal checks and inspections |
