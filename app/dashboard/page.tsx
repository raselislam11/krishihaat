import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth-server";
import { dashboardPath } from "@/lib/format";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

// /dashboard এ এলে role অনুযায়ী সঠিক ড্যাশবোর্ডে পাঠাই (Google callback-এর জন্যও কাজ করে)
export default async function DashboardIndexPage() {
  const session = await requireSession();
  const role = ((session.user as { role?: Role }).role ?? "user") as Role;
  redirect(dashboardPath(role));
}
