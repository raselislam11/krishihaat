import { Suspense } from "react";
import { BatchesBrowser } from "./batches-browser";

export const metadata = { title: "Browse Harvests" };

// useSearchParams ব্যবহার করে তাই Suspense boundary দরকার
export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
          <div className="mt-6 h-24 animate-pulse rounded-2xl bg-muted" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-96 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
      }
    >
      <BatchesBrowser />
    </Suspense>
  );
}
