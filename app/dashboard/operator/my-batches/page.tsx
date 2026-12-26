"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Loader2,
  PackagePlus,
  Pencil,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api-client";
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

// operator-এর নিজের সব ব্যাচ: edit, delete ও status পরিবর্তন
export default function MyBatchesPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const isVerified = Boolean(
    (session?.user as { isVerified?: boolean } | undefined)?.isVerified
  );

  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    batches: Batch[];
  }>("/api/operator/batches");

  const [filter, setFilter] = useState<"all" | BatchStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const batches = data?.batches ?? [];
  const visibleBatches =
    filter === "all" ? batches : batches.filter((batch) => batch.status === filter);

  async function changeStatus(batch: Batch, status: BatchStatus) {
    const messages: Record<BatchStatus, string> = {
      open: "Reopen this batch?",
      dispatched:
        "Mark this batch as dispatched? All confirmed orders for this batch will also be marked as dispatched.",
      delivered:
        "Mark this batch as delivered? All dispatched orders for this batch will also be marked as delivered.",
      cancelled:
        "Cancel this batch? All confirmed orders will be cancelled and their payments marked as refund pending.",
    };
    if (!window.confirm(messages[status])) return;

    setBusyId(batch._id);
    try {
      await apiFetch(`/api/batches/${batch._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Batch marked as ${status}`);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update batch status");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteBatch(batch: Batch) {
    if (
      !window.confirm(
        `Delete "${batch.title}"? This cannot be undone. Batches with confirmed or active orders cannot be deleted.`
      )
    ) {
      return;
    }

    setBusyId(batch._id);
    try {
      await apiFetch(`/api/batches/${batch._id}`, { method: "DELETE" });
      toast.success("Batch deleted");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete batch");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="My Batches"
        description="Manage all of your harvest batches and their lifecycle."
        action={
          isVerified ? (
            <Link
              href="/dashboard/operator/add-batch"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <PackagePlus className="size-4" /> Add Batch
            </Link>
          ) : (
            <span className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-xl bg-muted px-4 text-sm font-semibold text-muted-foreground">
              <PackagePlus className="size-4" /> Add Batch
            </span>
          )
        }
      />

      {!isVerified && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Verification pending</p>
            <p className="mt-0.5 text-amber-800">
              Batch management is locked until an admin verifies your operator account.
            </p>
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              filter === item.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <LoadingPanel text="Loading your batches..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && batches.length === 0 && (
        <EmptyPanel
          emoji="🌾"
          title="You have not created any batches yet"
          text="Create your first harvest batch so buyers can start pre-ordering."
          action={
            isVerified ? (
              <Link
                href="/dashboard/operator/add-batch"
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <PackagePlus className="size-4" /> Add Batch
              </Link>
            ) : undefined
          }
        />
      )}

      {!loading && !error && batches.length > 0 && visibleBatches.length === 0 && (
        <EmptyPanel
          emoji="🔎"
          title={`No ${filter} batches`}
          text="Try selecting a different status filter."
        />
      )}

      {!loading && !error && visibleBatches.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Harvest</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleBatches.map((batch) => {
                  const busy = busyId === batch._id;
                  return (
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
                            <Link
                              href={`/dashboard/operator/my-batches/${batch._id}`}
                              className="line-clamp-1 font-medium hover:text-primary hover:underline"
                            >
                              {batch.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {batch.cropName} • {batch.district}
                            </p>
                          </div>
                        </div>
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
                      <td className="px-4 py-3.5">
                        <p className="font-semibold">{formatTaka(batch.pricePerKg)}</p>
                        <p className="text-xs text-muted-foreground">per kg</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${batchStatusClass(batch.status)}`}
                        >
                          {capitalize(batch.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Link
                            href={`/dashboard/operator/my-batches/${batch._id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                          >
                            <Eye className="size-3.5" /> Orders
                          </Link>

                          {batch.status === "open" && (
                            <Link
                              href={`/dashboard/operator/my-batches/${batch._id}/edit`}
                              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted ${
                                isVerified ? "" : "pointer-events-none opacity-50"
                              }`}
                            >
                              <Pencil className="size-3.5" /> Edit
                            </Link>
                          )}

                          {batch.status === "open" && (
                            <>
                              <button
                                type="button"
                                disabled={busy || !isVerified}
                                onClick={() => changeStatus(batch, "dispatched")}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                              >
                                <Truck className="size-3.5" /> Dispatch
                              </button>
                              <button
                                type="button"
                                disabled={busy || !isVerified}
                                onClick={() => changeStatus(batch, "cancelled")}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                              >
                                <XCircle className="size-3.5" /> Cancel
                              </button>
                              <button
                                type="button"
                                disabled={busy || !isVerified}
                                onClick={() => deleteBatch(batch)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-background px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                {busy ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3.5" />
                                )}
                                Delete
                              </button>
                            </>
                          )}

                          {batch.status === "dispatched" && (
                            <button
                              type="button"
                              disabled={busy || !isVerified}
                              onClick={() => changeStatus(batch, "delivered")}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="size-3.5" />
                              )}
                              Mark Delivered
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !error && batches.length > 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Note: once a batch is dispatched or cancelled, it can no longer be edited or
          deleted.{" "}
          <button
            type="button"
            onClick={() => router.refresh()}
            className="text-primary hover:underline"
          >
            Refresh
          </button>
        </p>
      )}
    </div>
  );
}
