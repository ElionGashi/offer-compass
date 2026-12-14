import { expect, test } from "@playwright/test";

const offer = (page: import("@playwright/test").Page, n: number) =>
  page.getByRole("region", { name: `Offer ${n}` });

test("shows the sample offers with Kosovo take-home pay", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Which job offer");

  // €1,200 gross → €60 pension → €85 tax → €1,055 net
  await expect(offer(page, 1).getByTestId("net-monthly")).toHaveText("€1,055");
  // $2,000 × 0.86 = €1,720, minus 10% set aside
  await expect(offer(page, 2).getByTestId("net-monthly")).toHaveText("€1,548");

  const winner = page.getByTestId("verdict-row").first();
  await expect(winner).toContainText("Remote startup");
  await expect(winner).toContainText("Most money");
});

test("recalculates live as you type", async ({ page }) => {
  await page.goto("/");
  const gross = offer(page, 1).getByLabel("Gross salary / month");
  await gross.fill("1000");
  await expect(offer(page, 1).getByTestId("net-monthly")).toHaveText("€884");

  // An empty field doesn't wipe the result; it snaps back on blur.
  await gross.fill("");
  await expect(offer(page, 1).getByTestId("net-monthly")).toHaveText("€884");
  await gross.blur();
  await expect(gross).toHaveValue("1000");
});

test("adds and removes offers, up to four", async ({ page }) => {
  await page.goto("/");
  const add = page.getByRole("button", { name: "+ Add offer" });
  await add.click();
  await add.click();
  await expect(offer(page, 4)).toBeVisible();
  await expect(add).toBeDisabled();

  await page.getByRole("button", { name: "Remove offer 4" }).click();
  await expect(offer(page, 4)).toHaveCount(0);
  await expect(add).toBeEnabled();
});

test("saves a comparison and opens it from the share link", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Comparison name (optional)").fill("My December offers");
  await offer(page, 1).getByLabel("Company").fill("Prishtina Labs");
  await page.getByRole("button", { name: "Save & share" }).click();

  const link = page.getByTestId("share-link");
  // Generous timeout: the first save of a run also boots + migrates PGlite.
  await expect(link).toHaveText(/^\/c\/[a-z0-9]{10}$/, { timeout: 20_000 });
  const href = await link.getAttribute("href");

  await page.goto(href!);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("My December offers");
  await expect(page.getByText(/You're viewing a comparison saved on/)).toBeVisible();
  await expect(offer(page, 1).getByLabel("Company")).toHaveValue("Prishtina Labs");
  await expect(offer(page, 1).getByTestId("net-monthly")).toHaveText("€1,055");

  // Editing a shared comparison drops the old link (shares are snapshots).
  await offer(page, 1).getByLabel("Company").fill("Changed");
  await expect(page.getByTestId("share-link")).toHaveCount(0);
});

test("refuses to save an offer without a name", async ({ page }) => {
  await page.goto("/");
  await offer(page, 1).getByLabel("Company").fill("");
  await page.getByRole("button", { name: "Save & share" }).click();
  // Scoped to <main>: Next's route announcer is also role="alert".
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Offer 1: Give the offer a name",
  );
});

test("unknown share links show a friendly 404", async ({ page }) => {
  // The page shell streams before the lookup finishes, so the HTTP status is
  // already 200 by then; Next marks the not-found page noindex instead.
  await page.goto("/c/doesnotexi");
  await expect(page.getByText("This comparison doesn't exist")).toBeVisible();
});

test("exposes the calculator as a JSON API", async ({ request }) => {
  const res = await request.get("/api/net-salary?gross=1000");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toMatchObject({ net: 884, incomeTax: 66 });
});
