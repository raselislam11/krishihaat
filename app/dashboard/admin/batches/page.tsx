"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { useApiData } from "@/lib/use-api";
import {
  batchStatusClass,
  capitalize,
  formatDate,
  formatKg,
  formatTaka,
} from "@/lib/format";
import type { Batch, BatchStatus } from "@/lib/types";

const STATUS_FILTERS: Array<{ value: "all" | BatchStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

// admin: সব ব্যাচের read-only তালিকা + status filter
export default function AdminBatchesPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | BatchStatus>("all");

  const path =
    statusFilter === "all"
      ? "/api/admin/batches"
      : `/api/admin/batches?status=${statusFilter}`;
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    batches: Batch[];
  }>(path);

  const batches = data?.batches ?? [];

  return (
    <div>
      <PageHeader
        title="All Batches"
        description="Read-only view of every harvest batch listed on KrishiHaat."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatusFilter(item.value)}
            className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              statusFilter === item.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <LoadingPanel text="Loading batches..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && batches.length === 0 && (
        <EmptyPanel
          emoji="📦"
          title="No batches found"
          text="No harvest batches match the selected status filter."
        />
      )}

      {!loading && !error && batches.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Operator</th>
                  <th className="px-4 py-3 font-medium">Harvest</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {batches.map((batch) => (
                  <tr key={batch._id} className="align-top hover:bg-muted/30">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {batch.image ? (
                          <Image
                            src={batch.image}
                            alt={batch.cropName}
                            width={44}
                            height={44}
                            unoptimized
                            className="size-11 shrink-0 rounded-lg border object-cover"
                          />
                        ) : (
                          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-lg">
                            🌿
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="line-clamp-1 max-w-56 font-medium">{batch.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {batch.cropName} • {batch.district}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{batch.operatorName}</p>
                      <p className="max-w-44 truncate text-xs text-muted-foreground">
                        {batch.farmName || "—"} • {batch.operatorEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {formatDate(batch.harvestDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{formatKg(batch.availableKg)}</p>
                      <p className="text-xs text-muted-foreground">
                        of {formatKg(batch.totalKg)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      {formatTaka(batch.pricePerKg)}
                      <span className="block text-xs font-normal text-muted-foreground">
                        per kg
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${batchStatusClass(batch.status)}`}
                      >
                        {capitalize(batch.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/batches/${batch._id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                      >
                        <Eye className="size-3.5" /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
