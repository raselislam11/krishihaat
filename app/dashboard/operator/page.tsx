"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Package,
  PackagePlus,
  Sprout,
  Truck,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { StatCard } from "@/components/dashboard/stat-card";
import { authClient } from "@/lib/auth-client";
import { useApiData } from "@/lib/use-api";
import {
  capitalize,
  formatDate,
  formatKg,
  formatTaka,
  orderStatusClass,
  paymentStatusClass,
} from "@/lib/format";
import type { OperatorStats } from "@/lib/types";

// operator-এর ড্যাশবোর্ড: ব্যাচ, অর্ডার ও আয়ের সারসংক্ষেপ
export default function OperatorDashboardPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as
    | { name?: string; farmName?: string; isVerified?: boolean }
    | undefined;
  const isVerified = Boolean(user?.isVerified);

  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    stats: OperatorStats;
  }>("/api/operator/stats");

  const stats = data?.stats;
  const recentOrders = stats?.recentOrders ?? [];

  return (
    <div>
      <PageHeader
        title="Operator Dashboard"
        description={`Welcome back${user?.farmName ? `, ${user.farmName}` : ""}! Manage your harvest batches and orders.`}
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
            <p className="font-semibold">Your operator account is pending verification</p>
            <p className="mt-0.5 text-amber-800">
              An admin needs to verify your account before you can add or manage batches.
              You can still view your dashboard and update your profile.
            </p>
          </div>
        </div>
      )}

      {loading && <LoadingPanel text="Loading your dashboard..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Package className="size-5" />}
              label="Total Batches"
              value={stats.totalBatches}
              hint={`${stats.deliveredBatches} delivered • ${stats.cancelledBatches} cancelled`}
              tone="emerald"
            />
            <StatCard
              icon={<Sprout className="size-5" />}
              label="Open Batches"
              value={stats.openBatches}
              hint={`${formatKg(stats.totalKgAvailable)} still available`}
              tone="sky"
            />
            <StatCard
              icon={<Clock3 className="size-5" />}
              label="Total Orders"
              value={stats.totalOrders}
              hint={`${stats.pendingOrders} pending payment`}
              tone="amber"
            />
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Revenue"
              value={formatTaka(stats.totalRevenue)}
              hint={`${formatKg(stats.totalKgSold)} sold`}
              tone="purple"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Link
              href="/dashboard/operator/my-batches"
              className="group flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <Package className="size-9 rounded-xl bg-emerald-100 p-2 text-emerald-700" />
                <div>
                  <p className="font-semibold">My Batches</p>
                  <p className="text-xs text-muted-foreground">
                    View, edit, dispatch or cancel batches
                  </p>
                </div>
              </div>
              <span className="text-primary">→</span>
            </Link>

            <Link
              href="/dashboard/operator/my-batches"
              className="group flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <Truck className="size-9 rounded-xl bg-indigo-100 p-2 text-indigo-700" />
                <div>
                  <p className="font-semibold">Batch Orders</p>
                  <p className="text-xs text-muted-foreground">
                    Open a batch to see buyers and delivery details
                  </p>
                </div>
              </div>
              <span className="text-primary">→</span>
            </Link>

            <Link
              href="/dashboard/profile"
              className="group flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <Sprout className="size-9 rounded-xl bg-amber-100 p-2 text-amber-700" />
                <div>
                  <p className="font-semibold">Farm Profile</p>
                  <p className="text-xs text-muted-foreground">
                    Keep your farm name and contact info updated
                  </p>
                </div>
              </div>
              <span className="text-primary">→</span>
            </Link>
          </div>

          <section className="mt-6 rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-semibold">Recent Orders</h2>
              <Link
                href="/dashboard/operator/my-batches"
                className="text-sm font-medium text-primary hover:underline"
              >
                View batches
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-5">
                <EmptyPanel
                  emoji="📦"
                  title="No orders yet"
                  text="Once buyers pre-order your harvest batches, their orders will show up here."
                />
              </div>
            ) : (
              <div className="divide-y">
                {recentOrders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{order.batchTitle}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {order.buyerName} • {formatKg(order.quantityKg)} •{" "}
                        {formatTaka(order.totalAmount)} • {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${orderStatusClass(order.status)}`}
                      >
                        {capitalize(order.status)}
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${paymentStatusClass(order.paymentStatus)}`}
                      >
                        {capitalize(order.paymentStatus.replace("_", " "))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {isVerified && (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="size-4 shrink-0" />
              Your account is verified. You can create and manage harvest batches.
            </div>
          )}
        </>
      )}
    </div>
  );
}
