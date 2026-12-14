import { z } from "zod";

export const MAX_OFFERS = 4;

export const offerSchema = z.object({
  id: z.string().min(1).max(32),
  company: z.string().trim().min(1, "Give the offer a name").max(60),
  role: z.string().trim().max(60),
  /** payroll = Kosovo employment contract; contract = invoice / freelance. */
  employment: z.enum(["payroll", "contract"]),
  currency: z.enum(["EUR", "USD"]),
  /** Gross monthly salary (payroll) or monthly invoiced amount (contract). */
  monthlyAmount: z.number().min(0).max(100_000),
  /** Percent of the contract amount set aside for tax and contributions. */
  contractTaxRate: z.number().min(0).max(60),
  /** Gross annual bonus in the offer's currency. */
  annualBonus: z.number().min(0).max(1_000_000),
  /** Perks you'd otherwise pay for (meals, private health), EUR/month. */
  monthlyPerks: z.number().min(0).max(10_000),
  hoursPerWeek: z.number().min(1).max(80),
  officeDaysPerWeek: z.number().int().min(0).max(7),
  /** One-way commute in minutes. */
  commuteMinutes: z.number().min(0).max(300),
  paidLeaveDays: z.number().int().min(0).max(60),
});

export const comparisonSchema = z.object({
  title: z.string().trim().max(80),
  /** How many EUR one USD buys. Editable because rates move. */
  usdToEur: z.number().min(0.1).max(5),
  offers: z.array(offerSchema).min(1).max(MAX_OFFERS),
});

export type Offer = z.infer<typeof offerSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;

export const DEFAULT_USD_TO_EUR = 0.86;

export function blankOffer(id: string, overrides: Partial<Offer> = {}): Offer {
  return {
    id,
    company: "",
    role: "",
    employment: "payroll",
    currency: "EUR",
    monthlyAmount: 1000,
    contractTaxRate: 10,
    annualBonus: 0,
    monthlyPerks: 0,
    hoursPerWeek: 40,
    officeDaysPerWeek: 5,
    commuteMinutes: 20,
    paidLeaveDays: 20,
    ...overrides,
  };
}

/** A realistic starting point so the page is useful on first load. */
export function sampleComparison(): Comparison {
  return {
    title: "",
    usdToEur: DEFAULT_USD_TO_EUR,
    offers: [
      blankOffer("a", {
        company: "Local agency",
        role: "Full-stack developer",
        monthlyAmount: 1200,
        monthlyPerks: 60,
        officeDaysPerWeek: 5,
        commuteMinutes: 25,
      }),
      blankOffer("b", {
        company: "Remote startup",
        role: "Full-stack engineer",
        employment: "contract",
        currency: "USD",
        monthlyAmount: 2000,
        contractTaxRate: 10,
        officeDaysPerWeek: 0,
        commuteMinutes: 0,
        paidLeaveDays: 15,
      }),
    ],
  };
}
