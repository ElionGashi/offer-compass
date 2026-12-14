import { Comparator } from "@/components/comparator";
import { sampleComparison } from "@/lib/offers/schema";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Which job offer actually pays more?
        </h1>
        <p className="mt-3 text-muted">
          A €1,200 local salary, a $2,000 remote contract, an hour of daily commute — they don&apos;t
          compare at face value. Enter your offers to see take-home pay after Kosovo pension and tax,
          and what each one pays per hour of your life.
        </p>
      </div>
      <Comparator initial={sampleComparison()} />
    </main>
  );
}
