"use client";

import Link from "next/link";
import { CheckCircle2, ReceiptText, RotateCcw, Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { StatCard } from "@/components/dashboard/stat-card";
import { useApiData } from "@/lib/use-api";
import { formatDate, formatTaka, paymentStatusClass } from "@/lib/format";
import type { Payment } from "@/lib/types";

// buyer-এর নিজের পেমেন্ট ও লেনদেনের তালিকা
export default function UserPaymentsPage() {
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    payments: Payment[];
  }>("/api/payments/my");

  const payments = data?.payments ?? [];
  const validPayments = payments.filter((payment) => payment.status === "VALID");
  const totalPaid = validPayments.reduce((sum, payment) => sum + payment.amount, 0);
  const refundPending = payments.filter((payment) => payment.status === "VALID").length;

  return (
    <div>
      <PageHeader
        title="My Payments"
        description="All of your SSLCommerz transactions and their statuses."
        action={
          <Link
            href="/dashboard/user/orders"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            View Orders
          </Link>
        }
      />

      {loading && <LoadingPanel text="Loading your payments..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={<ReceiptText className="size-5" />}
              label="Total Transactions"
              value={payments.length}
              hint="All payment attempts"
              tone="sky"
            />
            <StatCard
              icon={<CheckCircle2 className="size-5" />}
              label="Successful Payments"
              value={validPayments.length}
              hint="Validated by SSLCommerz"
              tone="emerald"
            />
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Paid"
              value={formatTaka(totalPaid)}
              hint="Sum of valid payments"
              tone="purple"
            />
          </div>

          {refundPending > 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
              <RotateCcw className="mt-0.5 size-4 shrink-0" />
              <p>
                You have {refundPending} valid payment{refundPending === 1 ? "" : "s"}. If any
                order could not be confirmed, its refund is marked as{" "}
                <span className="font-semibold">refund pending</span> and our team will contact
                you.
              </p>
            </div>
          )}

          <div className="mt-6">
            {payments.length === 0 ? (
              <EmptyPanel
                emoji="💳"
                title="No payments yet"
                text="Once you place an order, its SSLCommerz transaction will appear here."
                action={
                  <Link
                    href="/batches"
                    className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Browse Harvests
                  </Link>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th className="px-5 py-3 font-medium">Transaction</th>
                        <th className="px-4 py-3 font-medium">Crop</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Method</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {payments.map((payment) => (
                        <tr key={payment._id} className="align-top hover:bg-muted/30">
                          <td className="px-5 py-3.5">
                            <p className="font-mono text-xs font-medium">{payment.tranId}</p>
                            {payment.valId && (
                              <p className="mt-0.5 max-w-48 truncate text-[11px] text-muted-foreground">
                                Val: {payment.valId}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5">{payment.cropName || "—"}</td>
                          <td className="px-4 py-3.5 font-semibold">
                            {formatTaka(payment.amount)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${paymentStatusClass(payment.status)}`}
                            >
                              {payment.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-muted-foreground">
                            {payment.cardType || "—"}
                          </td>
                          <td className="px-5 py-3.5 text-muted-foreground">
                            {formatDate(payment.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
