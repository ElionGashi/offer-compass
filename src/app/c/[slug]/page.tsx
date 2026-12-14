import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Comparator } from "@/components/comparator";
import { getDb } from "@/db/client";
import { findComparison } from "@/db/comparisons";

export const metadata: Metadata = {
  title: "Shared comparison",
  // Share links are private-ish: don't let search engines index them.
  robots: { index: false, follow: false },
};

export default function SharedPage({ params }: PageProps<"/c/[slug]">) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* params + DB are request-time data, so they stream inside Suspense. */}
      <Suspense fallback={<SharedSkeleton />}>
        {params.then(({ slug }) => (
          <SharedComparison slug={slug} />
        ))}
      </Suspense>
    </main>
  );
}

async function SharedComparison({ slug }: { slug: string }) {
  // Wait for a real request: the embedded PGlite driver reads the clock
  // synchronously, which Next forbids during prerendering.
  await connection();
  const saved = await findComparison(await getDb(), slug);
  if (!saved) notFound();

  const savedOn = saved.createdAt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Belgrade",
  });

  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">
        {saved.data.title || "Shared comparison"}
      </h1>
      <Comparator initial={saved.data} shared={{ slug: saved.slug, savedOn }} />
    </>
  );
}

function SharedSkeleton() {
  return (
    <div className="grid animate-pulse gap-6" aria-label="Loading comparison">
      <div className="h-9 w-64 rounded-lg bg-line" />
      <div className="h-20 rounded-2xl bg-card" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-96 rounded-2xl bg-card" />
        <div className="h-96 rounded-2xl bg-card" />
      </div>
    </div>
  );
}
