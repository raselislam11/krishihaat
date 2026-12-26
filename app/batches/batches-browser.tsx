"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { BatchCard } from "@/components/batch-card";
import { apiGet } from "@/lib/api";
import { BD_DISTRICTS, CROP_CATEGORIES } from "@/lib/constants";
import type { Batch, PaginatedBatches } from "@/lib/types";
import { inputClass } from "@/lib/ui";

const PAGE_SIZE = 9;

const SORT_OPTIONS = [
  { value: "", label: "Newest First" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "harvest-soonest", label: "Harvest: Soonest" },
];

// ব্যাচ ব্রাউজার: search, category, district, sort ও pagination URL-এ সংরক্ষণ করে
export function BatchesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${queryString}|${reloadKey}`;
  const [result, setResult] = useState<{
    key: string;
    data?: PaginatedBatches;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams(queryString);
    params.set("limit", String(PAGE_SIZE));
    if (!params.get("page")) params.set("page", "1");

    apiGet<PaginatedBatches>(`/api/batches?${params.toString()}`)
      .then((response) => {
        if (!cancelled) setResult({ key: requestKey, data: response });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            error: err instanceof Error ? err.message : "Could not load batches",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryString, requestKey]);

  const loading = result?.key !== requestKey;
  const data = result?.key === requestKey ? result.data ?? null : null;
  const error = result?.key === requestKey ? result.error ?? "" : "";

  function pushParams(params: URLSearchParams) {
    const next = params.toString();
    router.push(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  function updateFilter(key: string, value: string | null) {
    const params = new URLSearchParams(queryString);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page"); // filter change হলে page 1 এ ফিরি
    pushParams(params);
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("search") ?? "").trim();
    updateFilter("search", value || null);
  }

  function clearFilters() {
    router.push(pathname, { scroll: false });
  }

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(queryString);
    if (nextPage <= 1) params.delete("page");
    else params.set("page", String(nextPage));
    pushParams(params);
  }

  const hasFilters = Boolean(search || category || district || sort);
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const batches: Batch[] = data?.batches ?? [];

  const pages: (number | string)[] = [];
  if (totalPages > 1) {
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push("left-dots");
    }
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push("right-dots");
      pages.push(totalPages);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Marketplace
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Browse Harvest Batches
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Pre-order fresh harvests directly from verified farmers across
            Bangladesh.
          </p>
        </div>
      </div>

      {/* Search & filters */}
      <div className="mt-6 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              key={search}
              name="search"
              type="search"
              defaultValue={search}
              placeholder="Search by crop, batch title or farm name..."
              className={`${inputClass} pl-9`}
              aria-label="Search batches"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <Search className="size-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-category" className="mb-1 block text-xs font-medium text-muted-foreground">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(event) => updateFilter("category", event.target.value || null)}
              className={inputClass}
            >
              <option value="">All Categories</option>
              {CROP_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-district" className="mb-1 block text-xs font-medium text-muted-foreground">
              District
            </label>
            <select
              id="filter-district"
              value={district}
              onChange={(event) => updateFilter("district", event.target.value || null)}
              className={inputClass}
            >
              <option value="">All Districts</option>
              {BD_DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className="mb-1 block text-xs font-medium text-muted-foreground">
              Sort By
            </label>
            <select
              id="filter-sort"
              value={sort}
              onChange={(event) => updateFilter("sort", event.target.value || null)}
              className={inputClass}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasFilters}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="size-4" />
              Clear Filters
            </button>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3 text-xs">
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <SlidersHorizontal className="size-3.5" /> Active:
            </span>
            {search && (
              <FilterChip label={`Search: "${search}"`} onRemove={() => updateFilter("search", null)} />
            )}
            {category && (
              <FilterChip label={category} onRemove={() => updateFilter("category", null)} />
            )}
            {district && (
              <FilterChip label={district} onRemove={() => updateFilter("district", null)} />
            )}
            {sort && (
              <FilterChip
                label={SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort}
                onRemove={() => updateFilter("sort", null)}
              />
            )}
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
        <p>
          {loading ? (
            "Loading harvests..."
          ) : (
            <>
              Showing <span className="font-semibold text-foreground">{batches.length}</span>{" "}
              of <span className="font-semibold text-foreground">{total}</span> open batches
            </>
          )}
        </p>
        {totalPages > 1 && !loading && (
          <p>
            Page {page} of {totalPages}
          </p>
        )}
      </div>

      {loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-[390px] animate-pulse rounded-2xl border bg-card">
              <div className="aspect-[4/3] rounded-t-2xl bg-muted" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
                <div className="h-3 w-2/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-3 inline-flex h-9 items-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : batches.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed bg-card p-12 text-center">
          <p className="text-4xl">🌾</p>
          <h2 className="mt-3 text-lg font-semibold">No batches found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try changing your search or filters to see more harvests.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <X className="size-4" /> Clear Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <BatchCard key={batch._id} batch={batch} index={index} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                className="inline-flex h-9 items-center rounded-lg border bg-background px-3 text-sm font-medium disabled:opacity-40"
              >
                Previous
              </button>

              {pages.map((item) =>
                typeof item === "number" ? (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goToPage(item)}
                    className={`inline-flex size-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                      item === page
                        ? "bg-primary text-primary-foreground"
                        : "border bg-background hover:bg-muted"
                    }`}
                  >
                    {item}
                  </button>
                ) : (
                  <span key={item} className="px-1 text-sm text-muted-foreground">
                    …
                  </span>
                )
              )}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
                className="inline-flex h-9 items-center rounded-lg border bg-background px-3 text-sm font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {loading && (
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" /> Fetching latest harvests
        </div>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 font-medium text-foreground">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
