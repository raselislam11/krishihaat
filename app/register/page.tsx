import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";
import { dashboardPath } from "@/lib/format";
import type { Role } from "@/lib/types";
import { RegisterForm } from "./register-form";

export const metadata = { title: "Register" };
export const dynamic = "force-dynamic";

// রেজিস্ট্রেশন পেজ: লগইন থাকলে ড্যাশবোর্ডে পাঠাই
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const session = await getServerSession();
  if (session) {
    const role = ((session.user as { role?: Role }).role ?? "user") as Role;
    redirect(dashboardPath(role));
  }

  const { role } = await searchParams;
  return <RegisterForm defaultRole={role === "operator" ? "operator" : "user"} />;
}
