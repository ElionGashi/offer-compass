import { CURRENT_RULES, type PayrollRules } from "./rules";

export type BracketLine = {
  from: number;
  to: number | null;
  rate: number;
  taxedAmount: number;
  tax: number;
};

export type SalaryBreakdown = {
  gross: number;
  employeePension: number;
  taxableIncome: number;
  incomeTax: number;
  net: number;
  employerPension: number;
  /** What the employer actually pays: gross + employer pension share. */
  employerCost: number;
  /** Income tax as a share of gross, 0–1. */
  effectiveTaxRate: number;
  brackets: BracketLine[];
};

/** Round to cents, avoiding binary float artefacts like 0.1 + 0.2. */
export const roundCents = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateIncomeTax(
  taxableMonthly: number,
  rules: PayrollRules = CURRENT_RULES,
): { total: number; lines: BracketLine[] } {
  const lines = rules.monthlyBrackets.map((b) => {
    const upper = b.to ?? Number.POSITIVE_INFINITY;
    const taxedAmount = Math.max(0, Math.min(taxableMonthly, upper) - b.from);
    return {
      from: roundCents(b.from),
      to: b.to === null ? null : roundCents(b.to),
      rate: b.rate,
      taxedAmount: roundCents(taxedAmount),
      tax: roundCents(taxedAmount * b.rate),
    };
  });
  const total = roundCents(lines.reduce((sum, l) => sum + l.tax, 0));
  return { total, lines };
}

/**
 * Net monthly pay for a Kosovo payroll salary.
 *
 * gross → minus employee pension (5%) → taxable income → progressive PIT → net.
 */
export function calculateKosovoNet(
  grossMonthly: number,
  rules: PayrollRules = CURRENT_RULES,
): SalaryBreakdown {
  if (!Number.isFinite(grossMonthly) || grossMonthly < 0) {
    throw new RangeError("Gross salary must be a non-negative number");
  }

  const gross = roundCents(grossMonthly);
  const employeePension = roundCents(gross * rules.employeePensionRate);
  const taxableIncome = roundCents(gross - employeePension);
  const { total: incomeTax, lines } = calculateIncomeTax(taxableIncome, rules);
  const net = roundCents(taxableIncome - incomeTax);
  const employerPension = roundCents(gross * rules.employerPensionRate);

  return {
    gross,
    employeePension,
    taxableIncome,
    incomeTax,
    net,
    employerPension,
    employerCost: roundCents(gross + employerPension),
    effectiveTaxRate: gross === 0 ? 0 : incomeTax / gross,
    brackets: lines,
  };
}

/**
 * Net value of a one-off bonus paid together with a month's salary.
 * Computed as the difference in net pay, so it lands in the right brackets.
 */
export function netBonus(
  grossMonthly: number,
  grossBonus: number,
  rules: PayrollRules = CURRENT_RULES,
): number {
  if (grossBonus <= 0) return 0;
  const withBonus = calculateKosovoNet(grossMonthly + grossBonus, rules).net;
  const without = calculateKosovoNet(grossMonthly, rules).net;
  return roundCents(withBonus - without);
}
