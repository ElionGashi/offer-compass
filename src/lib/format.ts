const eurWhole = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const eurCents = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const plain = new Intl.NumberFormat("en-IE", { maximumFractionDigits: 0 });

export const formatEur = (n: number, { cents = false } = {}) =>
  (cents ? eurCents : eurWhole).format(n);

export const formatHours = (n: number) => `${plain.format(n)} h`;

export const formatPercent = (rate: number) =>
  `${(rate * 100).toLocaleString("en-IE", { maximumFractionDigits: 1 })}%`;
