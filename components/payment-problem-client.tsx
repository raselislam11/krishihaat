"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { OrderSummaryCard } from "@/components/order-summary-card";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { Order } from "@/lib/types";

// SSLCommerz fail/cancel redirect এর পর দেখানোর পেজ
export function PaymentProblemClient({
  variant,
}: {
  variant: "failed" | "cancelled";
}) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const queryBatchId = searchParams.get("batchId") ?? "";
  const message = searchParams.get("message") ?? "";

  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const canFetch = Boolean(session?.user && user?.role === "user" && orderId);

  const requestKey = canFetch ? orderId : "";
  const [result, setResult] = useState<{ key: string; order?: Order } | null>(null);

  useEffect(() => {
    if (!requestKey) return;
    let cancelled = false;
    apiFetch<{ success: boolean; order: Order }>(
      `/api/orders/${encodeURIComponent(orderId)}`
    )
      .then((response) => {
        if (!cancelled) setResult({ key: requestKey, order: response.order });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [requestKey, orderId]);

  const order = result?.key === requestKey ? result.order ?? null : null;
  const loading = canFetch && result?.key !== requestKey;

  const isFailed = variant === "failed";
  const targetBatchId = queryBatchId || order?.batchId || "";
  const retryHref = targetBatchId ? `/batches/${targetBatchId}` : "/batches";

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div
        className={`rounded-2xl border p-6 text-center ${
          isFailed
            ? "border-red-200 bg-red-50"
            : "border-amber-200 bg-amber-50"
        }`}
      >
        {isFailed ? (
          <XCircle className="mx-auto size-12 text-red-600" />
        ) : (
          <Ban className="mx-auto size-12 text-amber-600" />
        )}
        <h1
          className={`mt-3 text-2xl font-bold ${
            isFailed ? "text-red-900" : "text-amber-900"
          }`}
        >
          {isFailed ? "Payment failed" : "Payment cancelled"}
        </h1>
        <p
          className={`mt-2 text-sm leading-relaxed ${
            isFailed ? "text-red-800" : "text-amber-800"
          }`}
        >
          {isFailed
            ? "Your payment could not be completed. The order was not confirmed and no stock was reserved for you."
            : "You cancelled the payment before completing it. Your order was cancelled and no money was taken."}
        </p>
        {message && (
          <p className="mt-2 text-xs opacity-80">Reason: {message}</p>
        )}
      </div>

      {orderId && (
        <div className="mt-5 rounded-2xl border bg-card p-4 text-center text-sm shadow-sm">
          <p className="text-muted-foreground">
            Order ID: <span className="font-medium text-foreground">{orderId}</span>
          </p>
          {loading && (
            <p className="mt-1 text-xs text-muted-foreground">Loading order details...</p>
          )}
        </div>
      )}

      {order && (
        <div className="mt-5">
          <OrderSummaryCard order={order} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={retryHref}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RefreshCw className="size-4" />
          {targetBatchId ? "Try Again" : "Browse Batches"}
        </Link>
        <Link
          href="/dashboard/user/orders"
          className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
        >
          <ShoppingBag className="size-4" /> My Orders
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
        >
          <ArrowLeft className="size-4" /> Home
        </Link>
      </div>
    </div>
  );
}
