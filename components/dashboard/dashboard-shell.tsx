"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  ShoppingBag,
  Sparkles,
  Sprout,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/user-avatar";
import { authClient } from "@/lib/auth-client";
import { roleBadgeClass, roleLabel } from "@/lib/format";
import type { Role } from "@/lib/types";

type ShellUser = {
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isVerified?: boolean;
};

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
};

const NAV_ITEMS: Record<Role, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "My Payments", icon: CreditCard },
    { href: "/assistant", label: "AI Assistant", icon: Sparkles },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PackagePlus },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: Package },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Sprout },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
};

const PANEL_TITLES: Record<Role, string> = {
  user: "Buyer Panel",
  operator: "Operator Panel",
  admin: "Admin Panel",
};

function isNavActive(item: NavItem, pathname: string) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

// sidebar ও mobile drawer-এ ব্যবহৃত নেভিগেশন লিস্ট
function DashboardNav({
  items,
  pathname,
  compact,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  compact?: boolean;
  onNavigate: () => void;
}) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
      {items.map((item) => {
        const active = isNavActive(item, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            title={compact ? item.label : undefined}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            } ${compact ? "justify-center px-2" : ""}`}
          >
            <item.icon className="size-5 shrink-0" />
            {!compact && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

// সব ড্যাশবোর্ডের সাধারণ বডি: responsive sidebar, topbar ও logout
export function DashboardShell({
  user,
  children,
}: {
  user: ShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = NAV_ITEMS[user.role];

  async function handleLogout() {
    try {
      await authClient.signOut();
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out");
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
      <div className="mx-auto flex w-full max-w-[1440px]">
        {/* Desktop sidebar */}
        <aside
          className={`sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col border-r bg-sidebar transition-all duration-200 md:flex ${
            collapsed ? "w-[76px]" : "w-64"
          }`}
        >
          <div className="flex items-center justify-between border-b px-4 py-4">
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{PANEL_TITLES[user.role]}</p>
                <p className="truncate text-xs text-muted-foreground">{user.name}</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground hover:bg-muted"
            >
              {collapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronLeft className="size-4" />
              )}
            </button>
          </div>

          <DashboardNav
            items={items}
            pathname={pathname}
            compact={collapsed}
            onNavigate={() => setMobileOpen(false)}
          />

          <div className="border-t p-3">
            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? "Logout" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 ${
                collapsed ? "justify-center px-2" : ""
              }`}
            >
              <LogOut className="size-5 shrink-0" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-16 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Open dashboard menu"
                onClick={() => setMobileOpen(true)}
                className="inline-flex size-9 items-center justify-center rounded-lg border md:hidden"
              >
                <Menu className="size-5" />
              </button>
              <span className="text-sm font-semibold text-muted-foreground">
                {PANEL_TITLES[user.role]}
              </span>
              {user.role === "operator" && (
                <span
                  className={`hidden rounded-full border px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${
                    user.isVerified
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {user.isVerified ? "Verified Operator" : "Verification Pending"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Home className="size-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>

              <div className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3">
                <UserAvatar image={user.image} name={user.name} className="size-8" />
                <div className="hidden text-left sm:block">
                  <p className="max-w-32 truncate text-xs font-semibold leading-tight">
                    {user.name}
                  </p>
                  <span
                    className={`mt-0.5 inline-flex rounded-full border px-1.5 text-[10px] font-medium leading-4 ${roleBadgeClass(user.role)}`}
                  >
                    {roleLabel(user.role)}
                  </span>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 p-4 md:p-6">{children}</div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-sidebar shadow-xl"
            >
              <div className="flex items-center justify-between border-b px-4 py-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold">{PANEL_TITLES[user.role]}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.name}</p>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex size-8 items-center justify-center rounded-lg border bg-background"
                >
                  <X className="size-4" />
                </button>
              </div>

              <DashboardNav
                items={items}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />

              <div className="border-t p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="size-5" /> Logout
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
