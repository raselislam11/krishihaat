"use client";

import Link from "next/link";
import Image from "next/image";
import { Sprout } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { useApiData } from "@/lib/use-api";
import {
  capitalize,
  formatDate,
  formatKg,
  formatTaka,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/format";
import type { Order } from "@/lib/types";

// buyer-এর সব অর্ডারের তালিকা
export default function UserOrdersPage() {
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    orders: Order[];
  }>("/api/orders/my");

  const orders = data?.orders ?? [];

  return (
    <div>
      <PageHeader
        title="My Orders"
        description="Track all of your harvest pre-orders in one place."
        action={
          <Link
            href="/batches"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Sprout className="size-4" /> Browse Harvests
          </Link>
        }
      />

      {loading && <LoadingPanel text="Loading your orders..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyPanel
          emoji="🧺"
          title="You have not placed any orders yet"
          text="Explore fresh harvests from local farms and pre-order your favourites."
          action={
            <Link
              href="/batches"
              className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Browse Harvests
            </Link>
          }
        />
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b px-5 py-4 text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{orders.length}</span>{" "}
            order{orders.length === 1 ? "" : "s"}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Harvest</th>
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
                      <div className="flex items-center gap-3">
                        {order.image ? (
                          <Image
                            src={order.image}
                            alt={order.cropName}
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
                            href={`/batches/${order.batchId}`}
                            className="line-clamp-1 font-medium hover:text-primary hover:underline"
                          >
                            {order.batchTitle}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {order.farmName || "Local farm"} • {order.deliveryDistrict}
                          </p>
                        </div>
                      </div>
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
                      <p className="mt-1 max-w-40 truncate text-[11px] text-muted-foreground">
                        Tran: {order.tranId}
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
        </div>
      )}
    </div>
  );
}
