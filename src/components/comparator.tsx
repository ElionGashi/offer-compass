"use client";

import { nanoid } from "nanoid";
import { useMemo, useState, useTransition } from "react";
import { saveComparison } from "@/app/actions";
import { compareOffers } from "@/lib/offers/compare";
import {
  MAX_OFFERS,
  blankOffer,
  comparisonSchema,
  type Comparison,
  type Offer,
} from "@/lib/offers/schema";
import { NumberField, TextField } from "./fields";
import { OfferCard } from "./offer-card";
import { Results } from "./results";

type Props = {
  initial: Comparison;
  /** Set when viewing a saved comparison at /c/{slug}. */
  shared?: { slug: string; savedOn: string };
};

// On wide screens, fit the offers plus the "add" card in one row.
// Literal class names so Tailwind can see them.
const XL_COLUMNS: Record<number, string> = {
  1: "xl:grid-cols-2",
  2: "xl:grid-cols-3",
  3: "xl:grid-cols-4",
  4: "xl:grid-cols-4",
};

type SaveState =
  | { status: "idle" }
  | { status: "saved"; slug: string }
  | { status: "error"; message: string };

export function Comparator({ initial, shared }: Props) {
  const [comparison, setComparison] = useState<Comparison>(initial);
  const [save, setSave] = useState<SaveState>(
    shared ? { status: "saved", slug: shared.slug } : { status: "idle" },
  );
  const [isSaving, startSaving] = useTransition();

  const result = useMemo(() => compareOffers(comparison), [comparison]);
  const metricsById = new Map(result.metrics.map((m) => [m.offerId, m]));

  // Any edit invalidates the share link: saved comparisons are snapshots.
  const update = (fn: (c: Comparison) => Comparison) => {
    setComparison(fn);
    setSave((s) => (s.status === "idle" ? s : { status: "idle" }));
  };

  const updateOffer = (id: string, patch: Partial<Offer>) =>
    update((c) => ({
      ...c,
      offers: c.offers.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));

  const addOffer = () =>
    update((c) => ({ ...c, offers: [...c.offers, blankOffer(nanoid(8))] }));

  const removeOffer = (id: string) =>
    update((c) => ({ ...c, offers: c.offers.filter((o) => o.id !== id) }));

  const onSave = () => {
    const parsed = comparisonSchema.safeParse(comparison);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where =
        issue?.path[0] === "offers" && typeof issue.path[1] === "number"
          ? `Offer ${issue.path[1] + 1}: `
          : "";
      setSave({ status: "error", message: `${where}${issue?.message ?? "Check your inputs."}` });
      return;
    }
    startSaving(async () => {
      const res = await saveComparison(parsed.data);
      setSave(res.ok ? { status: "saved", slug: res.slug } : { status: "error", message: res.error });
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      {shared && (
        <p className="rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm">
          You&apos;re viewing a comparison saved on {shared.savedOn}. Edit anything to explore —
          saving creates a new link and leaves this one unchanged.
        </p>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-4 shadow-sm sm:flex-row sm:items-end">
        <TextField
          className="flex-1"
          label="Comparison name (optional)"
          value={comparison.title}
          onChange={(title) => update((c) => ({ ...c, title }))}
          placeholder="e.g. December offers"
          maxLength={80}
        />
        <div className="sm:w-40">
          <NumberField
            label="1 USD in EUR"
            value={comparison.usdToEur}
            onChange={(usdToEur) => update((c) => ({ ...c, usdToEur }))}
            min={0.1}
            max={5}
            step={0.01}
            suffix="€"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addOffer}
            disabled={comparison.offers.length >= MAX_OFFERS}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:bg-field disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add offer
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90 disabled:opacity-60"
          >
            {isSaving ? "Saving…" : "Save & share"}
          </button>
        </div>
      </div>

      <SaveStatus state={save} />

      <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${XL_COLUMNS[comparison.offers.length]}`}>
        {comparison.offers.map((offer, i) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            index={i}
            metrics={metricsById.get(offer.id)!}
            canRemove={comparison.offers.length > 1}
            onChange={(patch) => updateOffer(offer.id, patch)}
            onRemove={() => removeOffer(offer.id)}
          />
        ))}
        {comparison.offers.length < MAX_OFFERS && (
          <button
            type="button"
            onClick={addOffer}
            className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-sm font-medium text-muted transition hover:border-accent hover:text-accent"
          >
            <span className="text-2xl leading-none" aria-hidden="true">+</span>
            Add another offer
            <span className="text-xs font-normal">up to {MAX_OFFERS}</span>
          </button>
        )}
      </div>

      <Results offers={comparison.offers} result={result} />
    </div>
  );
}

function SaveStatus({ state }: { state: SaveState }) {
  const [copied, setCopied] = useState(false);

  if (state.status === "error") {
    return (
      <p role="alert" className="rounded-xl border border-danger/40 px-4 py-3 text-sm text-danger">
        {state.message}
      </p>
    );
  }
  if (state.status !== "saved") return null;

  const path = `/c/${state.slug}`;
  const copy = async () => {
    await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-xl border border-gold/40 bg-gold-soft px-4 py-3 text-sm sm:flex-row sm:items-center"
    >
      <span className="font-medium">Share link:</span>
      <a href={path} className="truncate font-mono text-accent underline" data-testid="share-link">
        {path}
      </a>
      <button
        type="button"
        onClick={copy}
        className="rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium hover:bg-field sm:ml-auto"
      >
        {copied ? "Copied!" : "Copy link"}
      </button>
    </div>
  );
}
