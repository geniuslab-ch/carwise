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
| Vehicle dataset with provenance notes (35 models) | `src/data/vehicles.ts` |
| Questionnaire → results | `src/app/[locale]/conseiller`, `src/app/[locale]/resultats` |
| Deal check + negotiation | `src/app/[locale]/bonne-affaire` |
| Compare / TCO / checklist / model guides | `comparer`, `cout-total`, `avant-achat`, `modeles/[slug]` |
| Lead capture (Supabase REST) / Stripe Checkout (CHF, TWINT via Dashboard) | `src/app/api/leads`, `src/app/api/checkout` |
| Database schema | `supabase/schema.sql` |
| i18n: `fr` live, `de`/`it` routed to a waitlist | `src/lib/i18n.ts`, `src/app/[locale]/layout.tsx` |

## Data honesty: read before launch

- **No numeric value is "verified" yet.** Reliability, depreciation rates and known issues are *editorial estimates*. Used prices come from a *model*, not from market quotes. The UI labels every figure (Vérifié / Estimation / Avis éditorial).
- **No listings are fabricated or scraped.** AutoScout24.ch has no public API, and its search URL format couldn't be verified (automated access is blocked). The "Annonces" button opens the marketplace and shows the exact filters to set. Replace `src/lib/listings.ts` once a partnership defines deep links and tracking.
- Before going live, have the dataset reviewed by 2–3 independent garagistes and get a legal review of the T&Cs, the nLPD privacy policy, and the insurance/credit lead flows (FINMA / LCC).
