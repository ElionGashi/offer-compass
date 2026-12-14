# Deploying Offer Compass for free

**Vercel** (Hobby plan) hosts the Next.js app and **Neon** (free plan) hosts
Postgres. Both have free tiers that need no credit card and are enough for a
portfolio project. Neon scales to zero when idle, so expect the first request
after a quiet period to take a second or two longer.

Time needed: about 15 minutes.

---

## 1. Create the database (Neon)

1. Sign up at <https://neon.tech> and create a project. Pick the region closest
   to your users (for Kosovo, choose **Frankfurt / eu-central-1**).
2. Open **Connect** and copy the **pooled** connection string. It looks like:

   ```
   postgresql://user:password@ep-xxxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```

## 2. Run the migrations

From your machine, in the project folder:

```bash
cp .env.example .env.local        # then paste the Neon URL into DATABASE_URL
npm run db:migrate                # → "Migrations applied."
```

Delete or empty `DATABASE_URL` in `.env.local` afterwards if you want local dev
to go back to the embedded database. `.env.local` is git-ignored.

## 3. Push to GitHub

```bash
git remote add origin https://github.com/<your-username>/offer-compass.git
git push -u origin main
```

The CI workflow in `.github/workflows/ci.yml` runs on every push: lint,
typecheck, unit/integration tests and Playwright.

## 4. Deploy on Vercel

1. Sign in at <https://vercel.com> with GitHub and choose **Add New → Project**.
2. Import the `offer-compass` repository. Vercel detects Next.js, so you don't
   need to change any build settings.
3. Under **Environment Variables**, add:

   | Name                  | Value                                           |
   | --------------------- | ----------------------------------------------- |
   | `DATABASE_URL`        | the Neon pooled connection string               |
   | `NEXT_PUBLIC_REPO_URL`| `https://github.com/<your-username>/offer-compass` (optional, shows a GitHub link in the header) |

4. Click **Deploy**. You'll get a URL like `offer-compass-xyz.vercel.app`. You
   can rename it under **Settings → Domains**.

> Without `DATABASE_URL`, the app refuses to start on Vercel and says so in the
> logs. It won't try to write the embedded database to Vercel's read-only disk.

## 5. Check it works

- Open the site, click **Save & share**, and open the share link in a private
  window.
- `https://<your-app>.vercel.app/api/net-salary?gross=1000` should return
  `"net": 884`.
- Paste the URL into LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/)
  to check the preview card.

Then put the URL into the **Live demo** section of the README.

---

## Later schema changes

1. Edit `src/db/schema.ts`.
2. `npm run db:generate` writes a new SQL file to `drizzle/`. Commit it.
3. Run `npm run db:migrate` against Neon **before** you push the code that
   needs it. Local PGlite applies new migrations automatically when it starts.

If you'd rather migrate automatically on each deploy, set Vercel's **Build
Command** to `npm run db:migrate && npm run build`. That's fine for a
single-environment portfolio app. With preview deployments, give previews their
own Neon branch so they can't migrate production.

## Other free hosts

The app is a plain Node server (`npm run build && npm start`), so it also
runs on **Render**, **Railway** or **Fly.io** with the same `DATABASE_URL`.
Render's free web services sleep after inactivity, which is why Vercel is the
default here.
