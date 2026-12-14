import { beforeAll, describe, expect, it } from "vitest";
import { sampleComparison } from "@/lib/offers/schema";
import { connectPglite, type Db } from "./client";
import { findComparison, insertComparison, isValidSlug } from "./comparisons";
import { comparisons } from "./schema";

// Real Postgres (PGlite, in memory) running the real migrations.
let db: Db;
beforeAll(async () => {
  db = await connectPglite("memory");
});

describe("comparisons repository", () => {
  it("saves a comparison and reads it back by slug", async () => {
    const data = { ...sampleComparison(), title: "December offers" };
    const slug = await insertComparison(db, data, "xk-2026");

    expect(isValidSlug(slug)).toBe(true);
    const found = await findComparison(db, slug);
    expect(found?.data).toEqual(data);
    expect(found?.rulesId).toBe("xk-2026");
    expect(found?.createdAt).toBeInstanceOf(Date);
  });

  it("generates a different slug for every save", async () => {
    const a = await insertComparison(db, sampleComparison(), "xk-2026");
    const b = await insertComparison(db, sampleComparison(), "xk-2026");
    expect(a).not.toBe(b);
  });

  it("returns null for unknown or malformed slugs without querying junk", async () => {
    expect(await findComparison(db, "zzzzzzzzzz")).toBeNull();
    expect(await findComparison(db, "'; drop table comparisons; --")).toBeNull();
    expect(await findComparison(db, "")).toBeNull();
  });

  it("returns null when a stored row no longer passes validation", async () => {
    await db.insert(comparisons).values({
      slug: "badrow2345",
      data: { title: "", usdToEur: 1, offers: [] } as never,
      rulesId: "xk-2026",
    });
    expect(await findComparison(db, "badrow2345")).toBeNull();
  });
});
