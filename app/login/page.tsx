import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";
import { dashboardPath } from "@/lib/format";
import type { Role } from "@/lib/types";
import { LoginForm } from "./login-form";

export const metadata = { title: "Login" };
export const dynamic = "force-dynamic";

// লগইন পেজ: ইতিমধ্যে লগইন থাকলে নিজের ড্যাশবোর্ডে পাঠাই
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getServerSession();
  if (session) {
    const role = ((session.user as { role?: Role }).role ?? "user") as Role;
    redirect(dashboardPath(role));
  }

  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "";

  return <LoginForm nextUrl={safeNext} />;
}
