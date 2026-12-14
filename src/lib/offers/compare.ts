import {
  calculateKosovoNet,
  netBonus,
  roundCents,
  type SalaryBreakdown,
} from "@/lib/payroll/kosovo";
import type { Comparison, Offer } from "./schema";

const WEEKS_PER_YEAR = 52;
const WORKDAYS_PER_WEEK = 5;

export type OfferMetrics = {
  offerId: string;
  /** Monthly amount converted to EUR, before tax. */
  grossMonthlyEur: number;
  netMonthly: number;
  netBonus: number;
  annualNet: number;
  annualPerks: number;
  /** Net pay + bonus + perks over a year, EUR. */
  annualValue: number;
  workHoursPerYear: number;
  commuteHoursPerYear: number;
  /** Annual value divided by hours spent working + commuting. */
  effectiveHourly: number;
  /** Only present for Kosovo payroll offers. */
  payroll: SalaryBreakdown | null;
};

export function toEur(amount: number, offer: Offer, usdToEur: number): number {
  return offer.currency === "USD" ? amount * usdToEur : amount;
}

export function computeOfferMetrics(
  offer: Offer,
  usdToEur: number,
): OfferMetrics {
  const grossMonthlyEur = roundCents(toEur(offer.monthlyAmount, offer, usdToEur));
  const bonusEur = toEur(offer.annualBonus, offer, usdToEur);

  let netMonthly: number;
  let bonusNet: number;
  let payroll: SalaryBreakdown | null = null;

  if (offer.employment === "payroll") {
    payroll = calculateKosovoNet(grossMonthlyEur);
    netMonthly = payroll.net;
    bonusNet = netBonus(grossMonthlyEur, bonusEur);
  } else {
    const keep = 1 - offer.contractTaxRate / 100;
    netMonthly = roundCents(grossMonthlyEur * keep);
    bonusNet = roundCents(bonusEur * keep);
  }

  const annualNet = roundCents(netMonthly * 12 + bonusNet);
  const annualPerks = roundCents(offer.monthlyPerks * 12);
  const annualValue = roundCents(annualNet + annualPerks);

  const workWeeks = Math.max(
    0,
    WEEKS_PER_YEAR - offer.paidLeaveDays / WORKDAYS_PER_WEEK,
  );
  const workHoursPerYear = Math.round(offer.hoursPerWeek * workWeeks);
  const commuteHoursPerYear = Math.round(
    (offer.officeDaysPerWeek * workWeeks * offer.commuteMinutes * 2) / 60,
  );
  const totalHours = workHoursPerYear + commuteHoursPerYear;

  return {
    offerId: offer.id,
    grossMonthlyEur,
    netMonthly,
    netBonus: bonusNet,
    annualNet,
    annualPerks,
    annualValue,
    workHoursPerYear,
    commuteHoursPerYear,
    effectiveHourly: totalHours > 0 ? roundCents(annualValue / totalHours) : 0,
    payroll,
  };
}

export type ComparisonResult = {
  metrics: OfferMetrics[];
  /** Offer id with the highest annual value (null if tied or < 2 offers). */
  bestValueId: string | null;
  /** Offer id with the highest pay per hour of your time. */
  bestHourlyId: string | null;
};

function bestBy(
  metrics: OfferMetrics[],
  pick: (m: OfferMetrics) => number,
): string | null {
  if (metrics.length < 2) return null;
  const sorted = [...metrics].sort((a, b) => pick(b) - pick(a));
  if (pick(sorted[0]) === pick(sorted[1])) return null;
  return sorted[0].offerId;
}

export function compareOffers(comparison: Comparison): ComparisonResult {
  const metrics = comparison.offers.map((o) =>
    computeOfferMetrics(o, comparison.usdToEur),
  );
  return {
    metrics,
    bestValueId: bestBy(metrics, (m) => m.annualValue),
    bestHourlyId: bestBy(metrics, (m) => m.effectiveHourly),
  };
}
