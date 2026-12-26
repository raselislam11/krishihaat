"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Package,
  Sparkles,
  Sprout,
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
import type { UserStats } from "@/lib/types";

// buyer-এর ড্যাশবোর্ড: নিজের অর্ডার ও খরচের সারসংক্ষেপ
export default function UserDashboardPage() {
  const { data: session } = authClient.useSession();
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    stats: UserStats;
  }>("/api/user/stats");

  const stats = data?.stats;
  const recentOrders = stats?.recentOrders ?? [];

  return (
    <div>
      <PageHeader
        title="My Dashboard"
        description={`Welcome back${session?.user?.name ? `, ${session.user.name}` : ""}! Track your harvest pre-orders here.`}
        action={
          <Link
            href="/batches"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Sprout className="size-4" /> Browse Harvests
          </Link>
        }
      />

      {loading && <LoadingPanel text="Loading your dashboard..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Package className="size-5" />}
              label="Total Orders"
              value={stats.totalOrders}
              hint="All orders placed"
              tone="emerald"
            />
            <StatCard
              icon={<Clock3 className="size-5" />}
              label="Active Orders"
              value={stats.activeOrders}
              hint="Pending, confirmed or dispatched"
              tone="amber"
            />
            <StatCard
              icon={<CheckCircle2 className="size-5" />}
              label="Completed Orders"
              value={stats.completedOrders}
              hint="Delivered to you"
              tone="sky"
            />
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Spent"
              value={formatTaka(stats.totalSpent)}
              hint="Paid orders only"
              tone="purple"
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Link
              href="/dashboard/user/orders"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <ShoppingBagIcon />
              <h3 className="mt-3 font-semibold">My Orders</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                See every pre-order, its quantity and delivery status.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                View orders <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/dashboard/user/payments"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Wallet className="size-8 rounded-xl bg-emerald-100 p-1.5 text-emerald-700" />
              <h3 className="mt-3 font-semibold">My Payments</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Check your transaction IDs and payment statuses.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                View payments <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            <Link
              href="/assistant"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Sparkles className="size-8 rounded-xl bg-amber-100 p-1.5 text-amber-700" />
              <h3 className="mt-3 font-semibold">Farm Assistant</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Ask our AI assistant to find the right harvest for you.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Ask now <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>

          <section className="mt-6 rounded-2xl border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-semibold">Recent Orders</h2>
              <Link
                href="/dashboard/user/orders"
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-5">
                <EmptyPanel
                  emoji="🧺"
                  title="No orders yet"
                  text="Pre-order fresh harvests directly from verified local farmers."
                  action={
                    <Link
                      href="/batches"
                      className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                    >
                      Browse Harvests
                    </Link>
                  }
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
                      <Link
                        href={`/batches/${order.batchId}`}
                        className="font-medium hover:text-primary hover:underline"
                      >
                        {order.batchTitle}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatKg(order.quantityKg)} • {formatTaka(order.totalAmount)} •{" "}
                        {formatDate(order.createdAt)}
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
        </>
      )}
    </div>
  );
}

function ShoppingBagIcon() {
  return (
    <span className="inline-flex size-8 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
      <Package className="size-5" />
    </span>
  );
}
