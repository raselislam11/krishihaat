"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, ReceiptText, Wallet } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { StatCard } from "@/components/dashboard/stat-card";
import { useApiData } from "@/lib/use-api";
import { formatDate, formatTaka, paymentStatusClass } from "@/lib/format";
import type { Payment } from "@/lib/types";

type PaymentFilter = "all" | "VALID" | "FAILED" | "CANCELLED";

const FILTERS: Array<{ value: PaymentFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

// admin: সব পেমেন্ট, status filter ও মোট valid আয়
export default function AdminTransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<PaymentFilter>("all");

  const path =
    statusFilter === "all"
      ? "/api/admin/payments"
      : `/api/admin/payments?status=${statusFilter}`;
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    payments: Payment[];
    totalRevenue: number;
  }>(path);

  const payments = data?.payments ?? [];
  const totalRevenue = data?.totalRevenue ?? 0;
  const validInView = payments.filter((payment) => payment.status === "VALID").length;

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Every SSLCommerz payment attempt on the platform."
      />

      {loading && <LoadingPanel text="Loading transactions..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Valid Revenue"
              value={formatTaka(totalRevenue)}
              hint="All time, valid payments only"
              tone="emerald"
            />
            <StatCard
              icon={<ReceiptText className="size-5" />}
              label="Transactions in View"
              value={payments.length}
              hint="Current status filter"
              tone="sky"
            />
            <StatCard
              icon={<CheckCircle2 className="size-5" />}
              label="Valid in View"
              value={validInView}
              hint="Successful payments in this list"
              tone="purple"
            />
          </div>

          <div className="mb-4 mt-6 flex flex-wrap gap-2">
            {FILTERS.map((item) => (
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

          {payments.length === 0 ? (
            <EmptyPanel
              emoji="💳"
              title="No transactions found"
              text="No payment records match the selected status filter."
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-3 font-medium">Transaction</th>
                      <th className="px-4 py-3 font-medium">Buyer</th>
                      <th className="px-4 py-3 font-medium">Crop / Operator</th>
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
                        <td className="px-4 py-3.5">
                          <p className="max-w-48 truncate">{payment.buyerEmail}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium">{payment.cropName || "—"}</p>
                          <p className="max-w-48 truncate text-xs text-muted-foreground">
                            {payment.operatorEmail}
                          </p>
                        </td>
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
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <CreditCard className="size-3.5" />
                            {payment.cardType || "—"}
                          </span>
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
        </>
      )}
    </div>
  );
}
