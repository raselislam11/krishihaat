"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CreditCard,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { PageHeader } from "@/components/dashboard/page-header";
import { ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { StatCard } from "@/components/dashboard/stat-card";
import { useApiData } from "@/lib/use-api";
import { formatTaka } from "@/lib/format";
import type { AdminStats } from "@/lib/types";

// admin-এর মূল ড্যাশবোর্ড: সব পরিসংখ্যান, monthly revenue chart ও quick links
export default function AdminDashboardPage() {
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    stats: AdminStats;
  }>("/api/admin/stats");

  const stats = data?.stats;

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="Overview of KrishiHaat users, harvests, orders and payments."
        action={
          <Link
            href="/dashboard/admin/users"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            <Users className="size-4" /> Manage Users
          </Link>
        }
      />

      {loading && <LoadingPanel text="Loading platform stats..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && stats && (
        <>
          {stats.pendingOperators > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                <p>
                  <span className="font-semibold">{stats.pendingOperators}</span> operator
                  account{stats.pendingOperators === 1 ? "" : "s"} waiting for verification.
                </p>
              </div>
              <Link
                href="/dashboard/admin/users"
                className="inline-flex h-8 items-center rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-700"
              >
                Review operators
              </Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<Wallet className="size-5" />}
              label="Total Revenue"
              value={formatTaka(stats.totalRevenue)}
              hint="All valid payments"
              tone="emerald"
            />
            <StatCard
              icon={<ShoppingBag className="size-5" />}
              label="Total Orders"
              value={stats.totalOrders}
              hint="Across all batches"
              tone="sky"
            />
            <StatCard
              icon={<Package className="size-5" />}
              label="Total Batches"
              value={stats.totalBatches}
              hint={`${stats.openBatches} currently open`}
              tone="amber"
            />
            <StatCard
              icon={<Users className="size-5" />}
              label="Total Users"
              value={stats.totalUsers}
              hint={`${stats.totalBuyers} buyers • ${stats.totalOperators} operators`}
              tone="purple"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<ShieldCheck className="size-5" />}
              label="Verified Operators"
              value={stats.verifiedOperators}
              hint={`${stats.pendingOperators} pending verification`}
              tone="emerald"
            />
            <StatCard
              icon={<Sprout className="size-5" />}
              label="Crops"
              value={stats.totalCrops}
              hint={`${stats.activeCrops} active crops`}
              tone="sky"
            />
            <StatCard
              icon={<CreditCard className="size-5" />}
              label="Payment Records"
              value={stats.totalPayments}
              hint="Valid, failed and cancelled"
              tone="amber"
            />
            <StatCard
              icon={<Users className="size-5" />}
              label="Buyers"
              value={stats.totalBuyers}
              hint="Registered buyer accounts"
              tone="slate"
            />
          </div>

          <section className="mt-6 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-semibold">Monthly Revenue</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Valid SSLCommerz payments grouped by month (BDT).
              </p>
            </div>
            <RevenueChart data={stats.monthlyRevenue} />
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              href="/dashboard/admin/crops"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Sprout className="size-9 rounded-xl bg-emerald-100 p-2 text-emerald-700" />
              <h3 className="mt-3 font-semibold">Manage Crops</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Add, edit, activate or remove crop categories.
              </p>
            </Link>

            <Link
              href="/dashboard/admin/users"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Users className="size-9 rounded-xl bg-sky-100 p-2 text-sky-700" />
              <h3 className="mt-3 font-semibold">Manage Users</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Verify operators and browse all accounts.
              </p>
            </Link>

            <Link
              href="/dashboard/admin/batches"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Package className="size-9 rounded-xl bg-amber-100 p-2 text-amber-700" />
              <h3 className="mt-3 font-semibold">All Batches</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Read-only view of every harvest batch.
              </p>
            </Link>

            <Link
              href="/dashboard/admin/transactions"
              className="group rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-primary/40"
            >
              <Wallet className="size-9 rounded-xl bg-purple-100 p-2 text-purple-700" />
              <h3 className="mt-3 font-semibold">Transactions</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Inspect all payment attempts and valid revenue.
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
