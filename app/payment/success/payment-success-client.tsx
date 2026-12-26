"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { OrderSummaryCard } from "@/components/order-summary-card";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import type { Order } from "@/lib/types";

// SSLCommerz success redirect এর পর অর্ডারের সর্বশেষ অবস্থা দেখাই
export function PaymentSuccessClient() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const statusHint = searchParams.get("status") ?? "";

  const { data: session, isPending } = authClient.useSession();
  const loggedIn = Boolean(session?.user);

  const [reloadKey, setReloadKey] = useState(0);
  const requestKey =
    !isPending && loggedIn && orderId ? `${orderId}|${reloadKey}` : "";
  const [result, setResult] = useState<{
    key: string;
    order?: Order;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (!requestKey) return;
    let cancelled = false;

    apiFetch<{ success: boolean; order: Order }>(
      `/api/orders/${encodeURIComponent(orderId)}`
    )
      .then((response) => {
        if (!cancelled) setResult({ key: requestKey, order: response.order });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            error: err instanceof Error ? err.message : "Could not load order",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, orderId]);

  const loading =
    !isPending && loggedIn && Boolean(orderId) && result?.key !== requestKey;
  const order = result?.key === requestKey ? result.order ?? null : null;
  const error = result?.key === requestKey ? result.error ?? "" : "";

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Confirming your payment...</p>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <ResultShell>
        <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
          <Clock className="mx-auto size-10 text-primary" />
          <h1 className="mt-3 text-xl font-bold">Login to view payment status</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Please log in with the buyer account used for this order to see its
            confirmation details.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(
              `/payment/success?orderId=${orderId}`
            )}`}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Login
          </Link>
        </div>
      </ResultShell>
    );
  }

  if (!orderId || error || !order) {
    return (
      <ResultShell>
        <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
          <AlertTriangle className="mx-auto size-10 text-amber-500" />
          <h1 className="mt-3 text-xl font-bold">Could not load order</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {!orderId
              ? "Order information is missing from the payment redirect."
              : error || "Order not found"}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Retry
            </button>
            <Link
              href="/dashboard/user/orders"
              className="inline-flex h-10 items-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </ResultShell>
    );
  }

  const refundPending =
    order.paymentStatus === "refund_pending" ||
    order.status === "cancelled" ||
    statusHint === "refund_pending";

  return (
    <ResultShell>
      <div className="mx-auto w-full max-w-xl space-y-5">
        {refundPending ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
            <AlertTriangle className="mx-auto size-12 text-amber-600" />
            <h1 className="mt-3 text-2xl font-bold text-amber-900">
              Payment received — refund pending
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-amber-800">
              Sorry! This harvest sold out before your payment could be confirmed,
              so your order was cancelled. Our team will process your refund
              shortly. Your payment is safely recorded as refund pending.
            </p>
          </div>
        ) : order.paymentStatus === "paid" ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            <h1 className="mt-3 text-2xl font-bold text-emerald-900">
              Payment successful!
            </h1>
            <p className="mt-2 text-sm text-emerald-800">
              Your order is confirmed and the harvest stock has been reserved for
              you. The farmer will harvest and dispatch fresh on schedule.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border bg-card p-6 text-center">
            <Clock className="mx-auto size-10 text-primary" />
            <h1 className="mt-3 text-xl font-bold">Payment under review</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              We have not received final confirmation for this payment yet.
              Please check My Orders in a moment or contact support with your
              transaction ID.
            </p>
          </div>
        )}

        <OrderSummaryCard order={order} />

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/user/orders"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ShoppingBag className="size-4" /> View My Orders
          </Link>
          <Link
            href="/batches"
            className="inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
          >
            <ArrowLeft className="size-4" /> Browse More Harvests
          </Link>
        </div>
      </div>
    </ResultShell>
  );
}

function ResultShell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-6xl px-4 py-12">{children}</div>;
}
