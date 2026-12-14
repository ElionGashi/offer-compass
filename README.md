# Offer Compass

**Compare job offers in Kosovo by what you actually take home.**

A €1,200 local salary, a $2,000 remote contract and an hour of daily commute
can't be compared at face value. Offer Compass converts each offer to net
monthly pay after Kosovo pension and income tax. It then adds bonuses and
perks, and shows how much each offer pays **per hour of your time**, commute
included. Comparisons can be saved and shared with a short link.

![Offer Compass comparing a local payroll job with a remote USD contract](docs/screenshots/desktop-light.png)

## Live demo

**🔗 _Add your Vercel URL here after deploying (see [docs/DEPLOY.md](docs/DEPLOY.md))._**

Try it with no setup: `/api/net-salary?gross=1000` returns the full Kosovo
gross → net breakdown as JSON.

<details>
<summary>More screenshots: dark mode, mobile</summary>

| Dark mode | Mobile |
| --- | --- |
| ![Dark mode](docs/screenshots/desktop-dark.png) | ![Mobile](docs/screenshots/mobile.png) |

</details>

## Features

- **Kosovo net salary calculator.** The 5% pension goes to the Pension
  Savings Trust, then progressive income tax applies (0% / 8% / 10%). An
  expandable **"Show the math"** panel shows every bracket line.
- **Up to 4 offers side by side.** Each can be Kosovo payroll or a
  contract/freelance deal, in EUR or USD with an editable exchange rate.
- **A full picture of each offer.** It counts the annual bonus (taxed at the
  correct marginal rate), perks, paid leave, hours, office days and commute.
- **A verdict.** Offers are ranked by yearly value, with a separate badge for
  the best pay per hour of your time.
- **Save & share.** Each save is an immutable snapshot at `/c/{slug}`. Editing
  a shared comparison and saving it creates a new link.
- **Public JSON API.** `GET /api/net-salary?gross=1000`
- Responsive, with light/dark themes, accessible labels, keyboard-friendly
  controls and a generated social preview image.

## How the numbers work

The rules for Kosovo payroll live in one file,
[`src/lib/payroll/rules.ts`](src/lib/payroll/rules.ts), which cites its
sources. A worked example for €1,000 gross per month:

| Step                                 | Amount     |
| ------------------------------------ | ---------- |
| Gross salary                         | €1,000.00  |
| − Employee pension (5%)              | −€50.00    |
| = Taxable income                     | €950.00    |
| − Tax: 0% on first €250              | €0.00      |
| − Tax: 8% on €250–€450               | −€16.00    |
| − Tax: 10% on €500 above €450        | −€50.00    |
| **= Net salary**                     | **€884.00**|

The employer also pays 5% to the pension, so the job costs them €1,050.

For contract offers you enter a percentage to set aside for tax and
contributions, because the right figure depends on how you're registered.
**Yearly value** is net pay × 12 + net bonus + perks. **Value per hour** is
yearly value ÷ (working hours + commuting hours).

## Tech stack and why

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, Cache Components) | One codebase for UI, server actions and the API. The home page is prerendered static, and share pages stream from the database inside `<Suspense>`. |
| Language | **TypeScript** (strict) | Shared types from the DB row to the UI. |
| Validation | **Zod** | One schema validates the form on the client and is checked again in the server action, the API and rows read from the database. |
| Database | **PostgreSQL** with **Drizzle ORM** | SQL-first, typed queries and generated SQL migrations committed to the repo. |
| Local DB | **PGlite** (Postgres compiled to WASM) | `npm run dev` works with no Docker and no install. Tests run against real Postgres, not mocks. |
| Prod DB | **Neon** (serverless Postgres) | Free tier, standard `pg` driver. |
| Styling | **Tailwind CSS v4** | Design tokens as CSS variables, with dark mode in one place. |
| Unit/integration tests | **Vitest** | Fast. Table-driven tax tests, plus repository tests on in-memory Postgres. |
| E2E tests | **Playwright** | Runs against a production build on desktop and mobile viewports. |
| CI | **GitHub Actions** | Lint → typecheck → tests → E2E on every push. |
| Hosting | **Vercel** + **Neon** | Both free. See [docs/DEPLOY.md](docs/DEPLOY.md). |

### Design decisions worth mentioning

- **Domain logic is pure and framework-free.** `src/lib/payroll` and
  `src/lib/offers` don't import React or Next, so they're easy to test and
  could move to another backend unchanged.
- **Every money value is rounded to cents at each step,** the way a payslip
  is. A property-style test checks that net + tax + pension always equals
  gross.
- **Shares are immutable snapshots** that store which rule set was used
  (`rules_id`). Old links stay accurate after the tax law changes.
- **Slugs** are 10 characters from an alphabet without look-alike characters.
  Lookups validate the slug format before touching the database.
- **One `Db` type covers two drivers.** It's `node-postgres` when
  `DATABASE_URL` is set and PGlite otherwise, so local dev and tests need no
  setup.

## Project structure

```
src/
  app/
    page.tsx                 # landing + comparator (static)
    c/[slug]/page.tsx        # shared comparison (streams from DB)
    api/net-salary/route.ts  # public JSON API
    actions.ts               # "Save & share" server action
    opengraph-image.tsx      # generated social card
  components/                # comparator, offer card, results, form fields
  db/
    schema.ts                # Drizzle table definition
    client.ts                # Neon (pg) or PGlite, picked by env
    comparisons.ts           # repository: insert / find by slug
  lib/
    payroll/                 # Kosovo rules + net salary calculator
    offers/                  # offer schema (zod) + comparison metrics
drizzle/                     # generated SQL migrations
e2e/                         # Playwright specs
scripts/migrate.ts           # apply migrations to DATABASE_URL
```

## Getting started

Requires **Node.js 22+**.

```bash
npm install
npm run dev          # http://localhost:3000
```

That's all you need. Without `DATABASE_URL`, an embedded Postgres is created in
`.data/pglite` and migrated automatically. To use a real Postgres instead, copy
`.env.example` to `.env.local` and set `DATABASE_URL`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Vitest unit + integration tests |
| `npm run test:e2e` | Playwright (builds and starts the app itself) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:generate` | Generate a migration after editing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |

First time running E2E tests: `npx playwright install chromium`.

## Testing

- **32 unit and integration tests** (Vitest):
  - Table-driven tax cases, bracket edges and the gross = net + tax + pension
    property.
  - Offer metrics: commute cost, USD conversion and bonus tax.
  - Schema limits.
  - Route-handler tests for the API.
  - Repository tests against in-memory Postgres using the real migrations.
- **7 end-to-end scenarios × 2 viewports** (Playwright):
  - Live recalculation.
  - Adding and removing offers.
  - Save → open share link → snapshot behaviour.
  - Validation errors.
  - 404 for unknown links.
  - The JSON API.

The tests caught real bugs during development. One was `?gross=` (empty)
being accepted as €0. Another was an input overlapping the remove button on
phones.

## API

```http
GET /api/net-salary?gross=1000
```

```json
{
  "rules": { "id": "xk-2026", "label": "Kosovo 2026 (primary employment)" },
  "currency": "EUR",
  "period": "month",
  "gross": 1000,
  "employeePension": 50,
  "taxableIncome": 950,
  "incomeTax": 66,
  "net": 884,
  "employerPension": 50,
  "employerCost": 1050,
  "effectiveTaxRate": 0.066,
  "brackets": [{ "from": 0, "to": 250, "rate": 0, "taxedAmount": 250, "tax": 0 }, "…"]
}
```

A missing, empty, negative or non-numeric `gross` returns `400` with an error
message.

## Limitations and what I'd build next

The scope is a deliberately small MVP. Known simplifications:

- Only **primary employment** is modelled. A secondary job in Kosovo is taxed
  at a flat rate, which isn't covered yet.
- Contract and freelance tax is a single percentage you choose, not a model of
  each business form.
- The USD → EUR rate is entered by hand rather than fetched live.

Possible next steps: a live exchange rate with caching, a secondary-employment
toggle, an "offer letter" PDF export, and Albanian / Serbian translations.

---

Built by Elion, a full-stack developer in Prishtina. *Estimates only — not tax
or legal advice.*

Licensed under the [MIT License](LICENSE).
