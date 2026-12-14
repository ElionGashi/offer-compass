"use client";

import { useId, useState, type ReactNode } from "react";

const fieldClass =
  "w-full min-w-0 rounded-lg border border-line bg-field px-3 py-2 text-sm text-ink tabular-nums outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25 disabled:opacity-50 aria-invalid:border-danger";

export function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-muted">
      {children}
    </label>
  );
}

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
};

/**
 * Numeric input that lets you type freely (clear it, type "1.") and only
 * commits values that are valid numbers inside [min, max]. On blur it snaps
 * back to the last committed value.
 */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  disabled,
}: NumberFieldProps) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const [committed, setCommitted] = useState(value);

  // Sync when the value changes from outside (e.g. switching currency).
  if (value !== committed) {
    setCommitted(value);
    if (Number(text) !== value) setText(String(value));
  }

  const parsed = Number(text);
  const invalid =
    text.trim() === "" || !Number.isFinite(parsed) || parsed < min || parsed > max;

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={text}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            const next = e.target.value;
            setText(next);
            const n = Number(next);
            if (next.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) {
              setCommitted(n);
              onChange(n);
            }
          }}
          onBlur={() => setText(String(value))}
          className={`${fieldClass} ${suffix ? "pr-12" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  required,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength: number;
  required?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        aria-invalid={(required && value.trim() === "") || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={fieldClass}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-line bg-field p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className="flex-1 rounded-md px-2 py-1.5 text-xs font-medium text-muted transition aria-checked:bg-card aria-checked:text-ink aria-checked:shadow-sm"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
