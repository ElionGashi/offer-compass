import { describe, expect, it } from "vitest";
import { calculateKosovoNet, netBonus, roundCents } from "./kosovo";

describe("calculateKosovoNet", () => {
  it.each([
    // gross, employee pension, taxable, tax, net
    [0, 0, 0, 0, 0],
    [250, 12.5, 237.5, 0, 237.5],
    [450, 22.5, 427.5, 14.2, 413.3],
    [1000, 50, 950, 66, 884],
    [2000, 100, 1900, 161, 1739],
  ])(
    "€%d gross → pension %d, taxable %d, tax %d, net %d",
    (gross, pension, taxable, tax, net) => {
      const r = calculateKosovoNet(gross);
      expect(r.employeePension).toBe(pension);
      expect(r.taxableIncome).toBe(taxable);
      expect(r.incomeTax).toBe(tax);
      expect(r.net).toBe(net);
    },
  );

  it("applies 0% exactly up to the €250 taxable threshold", () => {
    // 263.16 * 0.95 = 250.00 taxable — still in the 0% band.
    expect(calculateKosovoNet(263.16).incomeTax).toBe(0);
    expect(calculateKosovoNet(264).incomeTax).toBeGreaterThan(0);
  });

  it("reports the employer's cost including their 5% pension share", () => {
    const r = calculateKosovoNet(1000);
    expect(r.employerPension).toBe(50);
    expect(r.employerCost).toBe(1050);
  });

  it("breaks the tax down per bracket and the lines add up", () => {
    const r = calculateKosovoNet(1000);
    expect(r.brackets.map((b) => b.taxedAmount)).toEqual([250, 200, 500]);
    expect(r.brackets.map((b) => b.tax)).toEqual([0, 16, 50]);
    const sum = r.brackets.reduce((s, b) => s + b.tax, 0);
    expect(sum).toBe(r.incomeTax);
  });

  it("net + tax + pension always equals gross", () => {
    for (const gross of [123.45, 780, 1337.33, 4999.99]) {
      const r = calculateKosovoNet(gross);
      expect(roundCents(r.net + r.incomeTax + r.employeePension)).toBe(r.gross);
    }
  });

  it("rejects negative and non-finite input", () => {
    expect(() => calculateKosovoNet(-1)).toThrow(RangeError);
    expect(() => calculateKosovoNet(Number.NaN)).toThrow(RangeError);
  });
});

describe("netBonus", () => {
  it("taxes a bonus at the marginal rate after pension", () => {
    // Fully in the 10% band: 1000 × 0.95 × 0.90
    expect(netBonus(1000, 1000)).toBe(855);
  });

  it("returns 0 for no bonus", () => {
    expect(netBonus(1000, 0)).toBe(0);
  });

  it("lets a low salary's bonus use the cheaper brackets", () => {
    // Salary of 0 → the bonus month starts from the 0% band.
    expect(netBonus(0, 1000)).toBe(calculateKosovoNet(1000).net);
  });
});
