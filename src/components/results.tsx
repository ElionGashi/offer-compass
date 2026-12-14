import type { ComparisonResult, OfferMetrics } from "@/lib/offers/compare";
import type { Offer } from "@/lib/offers/schema";
import { formatEur, formatHours, formatPercent } from "@/lib/format";
import { CURRENT_RULES } from "@/lib/payroll/rules";

type Props = { offers: Offer[]; result: ComparisonResult };

const offerName = (o: Offer, i: number) => o.company.trim() || `Offer ${i + 1}`;

function Badge({ tone, children }: { tone: "gold" | "accent"; children: React.ReactNode }) {
  const cls =
    tone === "gold" ? "bg-gold-soft text-gold" : "bg-accent-soft text-accent";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>
  );
}

export function Results({ offers, result }: Props) {
  const byId = new Map(result.metrics.map((m) => [m.offerId, m]));
  const maxValue = Math.max(1, ...result.metrics.map((m) => m.annualValue));
  const ranked = offers
    .map((o, i) => ({ offer: o, index: i, m: byId.get(o.id)! }))
    .sort((a, b) => b.m.annualValue - a.m.annualValue);

  return (
    <div className="grid grid-cols-1 gap-6">
      <section aria-labelledby="verdict-heading" className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6">
        <h2 id="verdict-heading" className="text-lg font-semibold tracking-tight">
          The verdict
        </h2>
        <p className="mt-1 text-sm text-muted">
          Yearly value = net pay + net bonus + perks. Per hour counts the time you spend commuting.
        </p>

        <ol className="mt-5 grid gap-5">
          {ranked.map(({ offer, index, m }) => (
            <li key={offer.id} data-testid="verdict-row">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-medium">{offerName(offer, index)}</span>
                {result.bestValueId === offer.id && <Badge tone="gold">Most money</Badge>}
                {result.bestHourlyId === offer.id && <Badge tone="accent">Best for your time</Badge>}
                <span className="ml-auto text-lg font-semibold tabular-nums">
                  {formatEur(m.annualValue)}
                  <span className="text-sm font-normal text-muted"> / year</span>
                </span>
              </div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-field" aria-hidden="true">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${result.bestValueId === offer.id ? "bg-gold" : "bg-accent"}`}
                  style={{ width: `${(m.annualValue / maxValue) * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-sm text-muted tabular-nums">
                {formatEur(m.netMonthly)} / month take-home · {formatEur(m.effectiveHourly, { cents: true })} per hour of your time
                {m.commuteHoursPerYear > 0 && <> · {formatHours(m.commuteHoursPerYear)} commuting / year</>}
              </p>
              {m.payroll && <PayrollMath m={m} />}
            </li>
          ))}
        </ol>
      </section>

      <BreakdownTable offers={offers} result={result} byId={byId} />
    </div>
  );
}

function PayrollMath({ m }: { m: OfferMetrics }) {
  const p = m.payroll!;
  return (
    <details className="group mt-2 text-sm">
      <summary className="cursor-pointer select-none text-accent hover:underline">
        Show the math
      </summary>
      <div className="mt-2 rounded-lg bg-field p-3 tabular-nums">
        <MathRow label="Gross salary" value={formatEur(p.gross, { cents: true })} />
        <MathRow
          label={`Pension to Trust (${formatPercent(CURRENT_RULES.employeePensionRate)})`}
          value={`− ${formatEur(p.employeePension, { cents: true })}`}
        />
        <MathRow label="Taxable income" value={formatEur(p.taxableIncome, { cents: true })} strong />
        {p.brackets.map((b) => (
          <MathRow
            key={b.from}
            label={`${formatPercent(b.rate)} on ${formatEur(b.from)}${b.to === null ? "+" : `–${formatEur(b.to)}`} (${formatEur(b.taxedAmount, { cents: true })})`}
            value={`− ${formatEur(b.tax, { cents: true })}`}
            muted
          />
        ))}
        <MathRow label="Net salary" value={formatEur(p.net, { cents: true })} strong />
        <p className="mt-2 text-xs text-muted">
          Your employer also pays {formatEur(p.employerPension, { cents: true })} to your pension,
          so this job costs them {formatEur(p.employerCost, { cents: true })} / month.
        </p>
      </div>
    </details>
  );
}

function MathRow({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-0.5 ${strong ? "font-semibold" : ""} ${muted ? "pl-3 text-muted" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

type Row = {
  label: string;
  cell: (m: OfferMetrics, o: Offer) => string;
  best?: string | null;
  strong?: boolean;
};

function BreakdownTable({
  offers,
  result,
  byId,
}: Props & { byId: Map<string, OfferMetrics> }) {
  const rows: Row[] = [
    { label: "Gross / month (EUR)", cell: (m) => formatEur(m.grossMonthlyEur) },
    {
      label: "Pension (Trust)",
      cell: (m) => (m.payroll ? `− ${formatEur(m.payroll.employeePension)}` : "—"),
    },
    {
      label: "Tax",
      cell: (m, o) =>
        m.payroll
          ? `− ${formatEur(m.payroll.incomeTax)}`
          : `− ${formatEur(m.grossMonthlyEur - m.netMonthly)} (${o.contractTaxRate}%)`,
    },
    { label: "Take-home / month", cell: (m) => formatEur(m.netMonthly), strong: true },
    { label: "Bonus after tax / year", cell: (m) => formatEur(m.netBonus) },
    { label: "Perks / year", cell: (m) => formatEur(m.annualPerks) },
    { label: "Yearly value", cell: (m) => formatEur(m.annualValue), best: result.bestValueId, strong: true },
    { label: "Working hours / year", cell: (m) => formatHours(m.workHoursPerYear) },
    { label: "Commuting hours / year", cell: (m) => formatHours(m.commuteHoursPerYear) },
    {
      label: "Value per hour",
      cell: (m) => formatEur(m.effectiveHourly, { cents: true }),
      best: result.bestHourlyId,
      strong: true,
    },
  ];

  return (
    <section aria-labelledby="breakdown-heading" className="rounded-2xl border border-line bg-card shadow-sm">
      <h2 id="breakdown-heading" className="px-5 pt-5 text-lg font-semibold tracking-tight sm:px-6">
        Side by side
      </h2>
      <div className="overflow-x-auto px-2 pb-2 sm:px-3">
        {/* Scrolls sideways only when the offers genuinely don't fit. */}
        <table
          className="mt-3 w-full text-sm tabular-nums"
          style={{ minWidth: `${9 + offers.length * 6}rem` }}
        >
          <thead>
            <tr className="text-left text-xs text-muted">
              <th scope="col" className="px-3 py-2 font-medium">
                <span className="sr-only">Metric</span>
              </th>
              {offers.map((o, i) => (
                <th key={o.id} scope="col" className="px-3 py-2 text-right font-medium">
                  {offerName(o, i)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-line">
                <th scope="row" className={`px-3 py-2 text-left ${row.strong ? "font-semibold" : "font-normal text-muted"}`}>
                  {row.label}
                </th>
                {offers.map((o) => {
                  const isBest = row.best === o.id;
                  return (
                    <td
                      key={o.id}
                      className={`px-3 py-2 text-right ${row.strong ? "font-semibold" : ""} ${isBest ? "text-gold" : ""}`}
                    >
                      {isBest && <span className="sr-only">Best: </span>}
                      {row.cell(byId.get(o.id)!, o)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line px-5 py-4 text-xs text-muted sm:px-6">
        Kosovo payroll: 5% of gross goes to the Pension Savings Trust, then income tax is 0% up to €250,
        8% from €250 to €450 and 10% above, per month. Sources:{" "}
        {CURRENT_RULES.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ", "}
            <a className="underline hover:text-ink" href={s.url} target="_blank" rel="noreferrer">
              {s.label}
            </a>
          </span>
        ))}
        .
      </p>
    </section>
  );
}
