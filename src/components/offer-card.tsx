"use client";

import type { OfferMetrics } from "@/lib/offers/compare";
import type { Offer } from "@/lib/offers/schema";
import { formatEur } from "@/lib/format";
import { NumberField, Segmented, TextField } from "./fields";

type Props = {
  offer: Offer;
  index: number;
  metrics: OfferMetrics;
  canRemove: boolean;
  onChange: (patch: Partial<Offer>) => void;
  onRemove: () => void;
};

export function OfferCard({ offer, index, metrics, canRemove, onChange, onRemove }: Props) {
  const isContract = offer.employment === "contract";
  const cur = offer.currency === "EUR" ? "€" : "$";

  return (
    <section
      aria-label={`Offer ${index + 1}`}
      className="flex flex-col rounded-2xl border border-line bg-card shadow-sm"
    >
      <div className="flex items-start gap-2 border-b border-line p-4">
        <span className="mt-6 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
          {index + 1}
        </span>
        <div className="grid min-w-0 flex-1 gap-2">
          <TextField
            label="Company"
            value={offer.company}
            onChange={(company) => onChange({ company })}
            placeholder="e.g. Acme Prishtina"
            maxLength={60}
            required
          />
          <TextField
            label="Role"
            value={offer.role}
            onChange={(role) => onChange({ role })}
            placeholder="e.g. Full-stack developer"
            maxLength={60}
          />
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove offer ${index + 1}`}
            className="-mr-1 rounded-md p-1 text-muted hover:bg-field hover:text-danger"
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
              <path d="M6.3 5.3a1 1 0 0 1 1.4 0L10 7.6l2.3-2.3a1 1 0 1 1 1.4 1.4L11.4 9l2.3 2.3a1 1 0 0 1-1.4 1.4L10 10.4l-2.3 2.3a1 1 0 0 1-1.4-1.4L8.6 9 6.3 6.7a1 1 0 0 1 0-1.4Z" />
            </svg>
          </button>
        )}
      </div>

      <div className="grid gap-3 p-4">
        <Segmented
          label="Employment type"
          value={offer.employment}
          onChange={(employment) => onChange({ employment })}
          options={[
            { value: "payroll", label: "Kosovo payroll" },
            { value: "contract", label: "Contract / freelance" },
          ]}
        />

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <NumberField
            label={isContract ? "Invoice / month" : "Gross salary / month"}
            value={offer.monthlyAmount}
            onChange={(monthlyAmount) => onChange({ monthlyAmount })}
            min={0}
            max={100_000}
            step={50}
            suffix={cur}
          />
          <Segmented
            label="Currency"
            value={offer.currency}
            onChange={(currency) => onChange({ currency })}
            options={[
              { value: "EUR", label: "EUR" },
              { value: "USD", label: "USD" },
            ]}
          />
        </div>

        {isContract && (
          <div>
            <NumberField
              label="Set aside for tax & contributions"
              value={offer.contractTaxRate}
              onChange={(contractTaxRate) => onChange({ contractTaxRate })}
              min={0}
              max={60}
              step={0.5}
              suffix="%"
            />
            <p className="mt-1 text-xs text-muted">
              Depends on how you register (sole trader, LLC). Ask an accountant.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 items-end gap-3 [&>*]:min-w-0">
          <NumberField
            label="Yearly bonus, gross"
            value={offer.annualBonus}
            onChange={(annualBonus) => onChange({ annualBonus })}
            min={0}
            max={1_000_000}
            step={100}
            suffix={cur}
          />
          <NumberField
            label="Perks / month"
            value={offer.monthlyPerks}
            onChange={(monthlyPerks) => onChange({ monthlyPerks })}
            min={0}
            max={10_000}
            step={10}
            suffix="€"
          />
          <NumberField
            label="Hours / week"
            value={offer.hoursPerWeek}
            onChange={(hoursPerWeek) => onChange({ hoursPerWeek })}
            min={1}
            max={80}
            suffix="h"
          />
          <NumberField
            label="Paid leave"
            value={offer.paidLeaveDays}
            onChange={(paidLeaveDays) => onChange({ paidLeaveDays })}
            min={0}
            max={60}
            suffix="days"
          />
          <NumberField
            label="Office days / week"
            value={offer.officeDaysPerWeek}
            onChange={(officeDaysPerWeek) => onChange({ officeDaysPerWeek })}
            min={0}
            max={7}
            suffix="days"
          />
          <NumberField
            label="Commute, one way"
            value={offer.commuteMinutes}
            onChange={(commuteMinutes) => onChange({ commuteMinutes })}
            min={0}
            max={300}
            step={5}
            suffix="min"
            disabled={offer.officeDaysPerWeek === 0}
          />
        </div>
      </div>

      <div className="mt-auto flex items-baseline justify-between rounded-b-2xl border-t border-line bg-field px-4 py-3">
        <span className="text-xs font-medium text-muted">Take-home / month</span>
        <span className="text-lg font-semibold tabular-nums" data-testid="net-monthly">
          {formatEur(metrics.netMonthly)}
        </span>
      </div>
    </section>
  );
}
