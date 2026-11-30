# CarWise: used-car buying advisor (Switzerland, FR first)

> *La bonne voiture d'occasion. Au bon prix. Sans mauvaise surprise.*

- **Strategy, competition, monetization, financial model, roadmap:** [`docs/STRATEGY.md`](docs/STRATEGY.md)
- **12-month model (editable assumptions):** `node scripts/financial-model.mjs` → [`docs/financial-model-output.md`](docs/financial-model-output.md)
- **Logo:** [`public/brand/carwise-logo.svg`](public/brand/carwise-logo.svg), [`public/brand/carwise-mark.svg`](public/brand/carwise-mark.svg) (favicon: `src/app/icon.svg`)

## Run

```bash
npm install
cp .env.example .env.local   # optional: Supabase + Stripe keys
npm run dev                  # http://localhost:3000 → /fr
```

Without keys, leads are logged to the console in dev, and checkout falls back to the waitlist (HTTP 501).

## What's inside

| Area | Path |
|---|---|
| Recommendation engine (deterministic, no LLM) | `src/lib/scoring.ts` |
| Price model (transparent depreciation curve) | `src/lib/pricing.ts` |
| Swiss running-cost model (TCO) | `src/lib/costs.ts` |
| Vehicle dataset with provenance notes (43 models, incl. budget models from 2004) | `src/data/vehicles.ts` |
| Questionnaire → results | `src/app/[locale]/conseiller`, `src/app/[locale]/resultats` |
| Deal check + negotiation | `src/app/[locale]/bonne-affaire` |
| Compare / TCO / checklist / model guides | `comparer`, `cout-total`, `avant-achat`, `modeles/[slug]` |
| Lead capture (Supabase REST) / Stripe Checkout (CHF, TWINT via Dashboard) | `src/app/api/leads`, `src/app/api/checkout` |
| Database schema | `supabase/schema.sql` |
| i18n: `fr` live, `de`/`it` routed to a waitlist | `src/lib/i18n.ts`, `src/app/[locale]/layout.tsx` |

## Data honesty: read before launch

- **No numeric value is "verified" yet.** Reliability, depreciation rates and known issues are *editorial estimates*. Used prices come from a *model*, not from market quotes. The UI labels every figure (Vérifié / Estimation / Avis éditorial).
- **No listings are fabricated or scraped.** AutoScout24.ch has no public API, and its terms forbid scraping. CarWise sends users to AutoScout24's own search, pre-filtered (`/fr/s/mo-{model}/mk-{make}?firstRegistrationYearFrom=…&priceTo=…`, format and model keys checked in a browser on 2026-11-30). Add partner tracking in `src/lib/listings.ts` once an agreement is signed.
- **Small budgets (from CHF 500):** the engine also considers older and high-mileage examples, shows a safety warning, near-budget options clearly labelled, and a link to all listings under the budget.
- Before going live, have the dataset reviewed by 2–3 independent garagistes and get a legal review of the T&Cs, the nLPD privacy policy, and the insurance/credit lead flows (FINMA / LCC).
