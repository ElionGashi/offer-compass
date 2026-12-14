import { describe, expect, it } from "vitest";
import { compareOffers, computeOfferMetrics } from "./compare";
import { blankOffer, comparisonSchema, sampleComparison } from "./schema";

describe("computeOfferMetrics", () => {
  it("uses Kosovo payroll rules for a payroll offer", () => {
    const m = computeOfferMetrics(
      blankOffer("x", { monthlyAmount: 1200, monthlyPerks: 60 }),
      0.86,
    );
    expect(m.netMonthly).toBe(1055);
    expect(m.annualNet).toBe(12_660);
    expect(m.annualPerks).toBe(720);
    expect(m.annualValue).toBe(13_380);
    expect(m.payroll?.incomeTax).toBe(85);
  });

  it("converts USD and applies the contract tax rate", () => {
    const m = computeOfferMetrics(
      blankOffer("y", {
        employment: "contract",
        currency: "USD",
        monthlyAmount: 2000,
        contractTaxRate: 10,
      }),
      0.86,
    );
    expect(m.grossMonthlyEur).toBe(1720);
    expect(m.netMonthly).toBe(1548);
    expect(m.payroll).toBeNull();
  });

  it("counts commute time against your hourly rate", () => {
    const base = { monthlyAmount: 1200, paidLeaveDays: 20 };
    const remote = computeOfferMetrics(
      blankOffer("r", { ...base, officeDaysPerWeek: 0 }),
      1,
    );
    const office = computeOfferMetrics(
      blankOffer("o", { ...base, officeDaysPerWeek: 5, commuteMinutes: 30 }),
      1,
    );
    expect(remote.annualValue).toBe(office.annualValue);
    // 48 working weeks × 5 days × 60 min = 240 h
    expect(office.commuteHoursPerYear).toBe(240);
    expect(office.effectiveHourly).toBeLessThan(remote.effectiveHourly);
  });

  it("includes the net bonus in the annual value", () => {
    const m = computeOfferMetrics(
      blankOffer("b", { monthlyAmount: 1000, annualBonus: 1000 }),
      1,
    );
    expect(m.netBonus).toBe(855);
    expect(m.annualNet).toBe(884 * 12 + 855);
  });
});

describe("compareOffers", () => {
  it("picks the best offer by annual value and by hourly rate", () => {
    const result = compareOffers(sampleComparison());
    expect(result.bestValueId).toBe("b");
    expect(result.bestHourlyId).toBe("b");
  });

  it("returns no winner for a tie or a single offer", () => {
    const tie = {
      ...sampleComparison(),
      offers: [blankOffer("a"), blankOffer("b")],
    };
    expect(compareOffers(tie).bestValueId).toBeNull();

    const single = { ...sampleComparison(), offers: [blankOffer("a")] };
    expect(compareOffers(single).bestValueId).toBeNull();
  });
});

describe("comparisonSchema", () => {
  it("accepts the sample comparison", () => {
    expect(comparisonSchema.safeParse(sampleComparison()).success).toBe(true);
  });

  it("rejects more than four offers", () => {
    const c = sampleComparison();
    c.offers = ["a", "b", "c", "d", "e"].map((id) =>
      blankOffer(id, { company: id }),
    );
    expect(comparisonSchema.safeParse(c).success).toBe(false);
  });

  it("rejects an unnamed offer and out-of-range numbers", () => {
    const c = sampleComparison();
    c.offers[0].company = "  ";
    expect(comparisonSchema.safeParse(c).success).toBe(false);

    const d = sampleComparison();
    d.offers[0].monthlyAmount = -5;
    expect(comparisonSchema.safeParse(d).success).toBe(false);
  });
});
