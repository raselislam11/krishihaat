"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Loader2,
  PackagePlus,
  Pencil,
  ShoppingBag,
  Sprout,
  Truck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { StatCard } from "@/components/dashboard/stat-card";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api-client";
import { useApiData } from "@/lib/use-api";
import {
  batchStatusClass,
  capitalize,
  formatDate,
  formatKg,
  formatTaka,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/format";
import type { Batch, BatchStatus, Order } from "@/lib/types";

type BatchOrdersResponse = {
  success: boolean;
  batch: Batch;
  orders: Order[];
  summary: {
    totalOrders: number;
    confirmedOrders: number;
    pendingOrders: number;
    totalKgSold: number;
    totalRevenue: number;
  };
};

// operator-এর একটি ব্যাচের detail, buyer list ও order summary
export function OperatorBatchDetail({ batchId }: { batchId: string }) {
  const { data: session } = authClient.useSession();
  const isVerified = Boolean(
    (session?.user as { isVerified?: boolean } | undefined)?.isVerified
  );

  const { data, loading, error, reload } = useApiData<BatchOrdersResponse>(
    `/api/batches/${batchId}/orders`
  );
  const [busy, setBusy] = useState(false);

  const batch = data?.batch;
  const orders = data?.orders ?? [];
  const summary = data?.summary;

  async function changeStatus(status: BatchStatus) {
    if (!batch) return;
    const messages: Record<BatchStatus, string> = {
      open: "Reopen this batch?",
      dispatched:
        "Mark this batch as dispatched? All confirmed orders will also be marked as dispatched.",
      delivered:
        "Mark this batch as delivered? All dispatched orders will also be marked as delivered.",
      cancelled:
        "Cancel this batch? All confirmed orders will be cancelled and their payments marked as refund pending.",
    };
    if (!window.confirm(messages[status])) return;

    setBusy(true);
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
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={batch?.title ?? "Batch Details"}
        description={
          batch
            ? `${batch.cropName} • ${batch.farmName || "Local farm"} • ${batch.district}`
            : "View harvest batch orders and buyer information."
        }
        action={
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            <ArrowLeft className="size-4" /> My Batches
          </Link>
        }
      />

      {!isVerified && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <p>
            Your operator account is pending verification, so batch status actions are
            disabled until an admin verifies you.
          </p>
        </div>
      )}

      {loading && <LoadingPanel text="Loading batch and orders..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && batch && summary && (
        <>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${batchStatusClass(batch.status)}`}
                  >
                    {capitalize(batch.status)}
                  </span>
                  <Link
                    href={`/batches/${batch._id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Eye className="size-3.5" /> View public page
                  </Link>
                </div>
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {batch.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {batch.status === "open" && isVerified && (
                  <Link
                    href={`/dashboard/operator/my-batches/${batch._id}/edit`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium hover:bg-muted"
                  >
                    <Pencil className="size-4" /> Edit Batch
                  </Link>
                )}
                {batch.status === "open" && (
                  <>
                    <button
                      type="button"
                      disabled={busy || !isVerified}
                      onClick={() => changeStatus("dispatched")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                    >
                      <Truck className="size-4" /> Dispatch
                    </button>
                    <button
                      type="button"
                      disabled={busy || !isVerified}
                      onClick={() => changeStatus("cancelled")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle className="size-4" /> Cancel Batch
                    </button>
                  </>
                )}
                {batch.status === "dispatched" && (
                  <button
                    type="button"
                    disabled={busy || !isVerified}
                    onClick={() => changeStatus("delivered")}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-4" />
                    )}
                    Mark Delivered
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-3 border-t pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-muted-foreground">Harvest Date</p>
                <p className="mt-0.5 font-medium">{formatDate(batch.harvestDate)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Stock</p>
                <p className="mt-0.5 font-medium">
                  {formatKg(batch.availableKg)} available of {formatKg(batch.totalKg)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Price per kg</p>
                <p className="mt-0.5 font-medium">{formatTaka(batch.pricePerKg)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Min Order / Delivery</p>
                <p className="mt-0.5 font-medium">
                  {formatKg(batch.minOrderKg)} / {formatTaka(batch.deliveryCharge)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              icon={<ShoppingBag className="size-5" />}
              label="Total Orders"
              value={summary.totalOrders}
              tone="sky"
            />
            <StatCard
              icon={<Users className="size-5" />}
              label="Confirmed Orders"
              value={summary.confirmedOrders}
              tone="emerald"
            />
            <StatCard
              icon={<Sprout className="size-5" />}
              label="Pending Orders"
              value={summary.pendingOrders}
              tone="amber"
            />
            <StatCard
              icon={<PackagePlus className="size-5" />}
              label="Total Kg Sold"
              value={formatKg(summary.totalKgSold)}
              tone="slate"
            />
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Revenue"
              value={formatTaka(summary.totalRevenue)}
              tone="purple"
            />
          </div>

          <section className="mt-6 rounded-2xl border bg-card shadow-sm">
            <div className="border-b px-5 py-4">
              <h2 className="font-semibold">Buyer Orders</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Contact and delivery details are visible only to you as the batch owner.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="p-5">
                <EmptyPanel
                  emoji="🧺"
                  title="No orders for this batch yet"
                  text="Buyers who pre-order this harvest will appear here with their delivery details."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-medium">Buyer</th>
                      <th className="px-4 py-3 font-medium">Delivery</th>
                      <th className="px-4 py-3 font-medium">Quantity</th>
                      <th className="px-4 py-3 font-medium">Total</th>
                      <th className="px-4 py-3 font-medium">Order Status</th>
                      <th className="px-4 py-3 font-medium">Payment</th>
                      <th className="px-5 py-3 font-medium">Ordered On</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.map((order) => (
                      <tr key={order._id} className="align-top hover:bg-muted/30">
                        <td className="px-5 py-3.5">
                          <p className="font-medium">{order.buyerName}</p>
                          <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
                          <p className="text-xs text-muted-foreground">{order.buyerPhone}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="max-w-52 text-xs">{order.deliveryAddress}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {order.deliveryDistrict}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">{formatKg(order.quantityKg)}</td>
                        <td className="px-4 py-3.5 font-semibold">
                          {formatTaka(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${orderStatusClass(order.status)}`}
                          >
                            {capitalize(order.status)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${paymentStatusClass(order.paymentStatus)}`}
                          >
                            {capitalize(order.paymentStatus.replace("_", " "))}
                          </span>
                          <p className="mt-1 max-w-40 truncate font-mono text-[11px] text-muted-foreground">
                            {order.tranId}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
