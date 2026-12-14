import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">This comparison doesn&apos;t exist</h1>
      <p className="mt-2 text-muted">The link may be mistyped, or it was never saved.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
      >
        Compare your own offers
      </Link>
    </main>
  );
}
