/**
 * Kosovo payroll rules for regular (primary) employment.
 *
 * Kept as plain data so a change in the law is a one-file edit with a
 * matching test update, not a hunt through UI code.
 *
 * Sources (checked December 2026):
 * - PwC Worldwide Tax Summaries, Kosovo — Taxes on personal income
 *   (last reviewed 07 Aug 2026): 0% up to EUR 3,000/yr, 8% EUR 3,000.01–5,400,
 *   10% above EUR 5,400.
 * - PwC Worldwide Tax Summaries, Kosovo — Other taxes: compulsory pension
 *   contribution 10% (5% employee, withheld from gross; 5% employer), paid to
 *   the Kosovo Pension Savings Trust (Trusti).
 *
 * Employee pension contributions are deducted before income tax is computed,
 * which is how Kosovo payroll withholding works in practice.
 */

export type TaxBracket = {
  /** Lower bound (exclusive) of the bracket, in EUR per month. */
  from: number;
  /** Upper bound (inclusive), or null for the top bracket. */
  to: number | null;
  rate: number;
};

export type PayrollRules = {
  id: string;
  label: string;
  monthlyBrackets: TaxBracket[];
  employeePensionRate: number;
  employerPensionRate: number;
  sources: { label: string; url: string }[];
};

const annualToMonthly = (amount: number) => amount / 12;

export const KOSOVO_2026: PayrollRules = {
  id: "xk-2026",
  label: "Kosovo 2026 (primary employment)",
  monthlyBrackets: [
    { from: 0, to: annualToMonthly(3_000), rate: 0 },
    { from: annualToMonthly(3_000), to: annualToMonthly(5_400), rate: 0.08 },
    { from: annualToMonthly(5_400), to: null, rate: 0.1 },
  ],
  employeePensionRate: 0.05,
  employerPensionRate: 0.05,
  sources: [
    {
      label: "PwC Tax Summaries — Kosovo personal income tax",
      url: "https://taxsummaries.pwc.com/kosovo/individual/taxes-on-personal-income",
    },
    {
      label: "PwC Tax Summaries — Kosovo pension contributions",
      url: "https://taxsummaries.pwc.com/Kosovo/Individual/Other-taxes",
    },
  ],
};

export const CURRENT_RULES = KOSOVO_2026;
