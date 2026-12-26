"use client";

import { useState } from "react";
import { BadgeCheck, Loader2, ShieldOff, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { UserAvatar } from "@/components/user-avatar";
import { apiFetch } from "@/lib/api-client";
import {
  capitalize,
  formatDate,
  roleBadgeClass,
  roleLabel,
} from "@/lib/format";
import { useApiData } from "@/lib/use-api";
import type { AppUser } from "@/lib/types";

type RoleFilter = "all" | "user" | "operator" | "admin";

const ROLE_FILTERS: Array<{ value: RoleFilter; label: string }> = [
  { value: "all", label: "All Users" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

// admin: সব ইউজার দেখা, role filter ও operator verify/unverify
export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  const path =
    roleFilter === "all" ? "/api/admin/users" : `/api/admin/users?role=${roleFilter}`;
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    users: AppUser[];
  }>(path);

  const users = data?.users ?? [];

  async function toggleVerified(user: AppUser) {
    const next = !user.isVerified;
    if (
      !window.confirm(
        next
          ? `Verify ${user.name}? They will be able to create and manage batches.`
          : `Unverify ${user.name}? They will no longer be able to manage batches.`
      )
    ) {
      return;
    }

    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: next }),
      });
      toast.success(next ? "Operator verified" : "Operator unverified");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update verification");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Users"
        description="Browse all accounts and verify operator requests."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {ROLE_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setRoleFilter(item.value)}
            className={`inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              roleFilter === item.value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <LoadingPanel text="Loading users..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && users.length === 0 && (
        <EmptyPanel
          emoji="👥"
          title="No users found"
          text="No accounts match the selected role filter."
        />
      )}

      {!loading && !error && users.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Farm / Address</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => {
                  const busy = busyId === user._id;
                  return (
                    <tr key={user._id} className="align-top hover:bg-muted/30">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            image={user.image}
                            name={user.name}
                            className="size-9 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-medium">{user.name}</p>
                            <p className="max-w-48 truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleBadgeClass(user.role)}`}
                        >
                          {roleLabel(user.role)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p>{user.phone || "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.district || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-56 truncate text-xs">
                          {user.role === "operator"
                            ? user.farmName || "—"
                            : user.address || "—"}
                        </p>
                        {user.role === "operator" && (
                          <p className="max-w-56 truncate text-xs text-muted-foreground">
                            {user.address || "—"}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {user.role === "operator" ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                              user.isVerified
                                ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                                : "border-amber-200 bg-amber-100 text-amber-800"
                            }`}
                          >
                            {user.isVerified ? (
                              <BadgeCheck className="size-3.5" />
                            ) : (
                              <ShieldOff className="size-3.5" />
                            )}
                            {user.isVerified ? "Verified" : "Pending"}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {user.role === "operator" ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleVerified(user)}
                            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium disabled:opacity-50 ${
                              user.isVerified
                                ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {busy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <UserCheck className="size-3.5" />
                            )}
                            {user.isVerified ? "Unverify" : "Verify"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {capitalize(user.role === "admin" ? "admin" : "no action")}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
