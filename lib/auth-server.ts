import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import type { Role } from "./types";

// সার্ভার সাইডে বর্তমান সেশন পড়ি
export async function getServerSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("Session lookup failed:", error);
    return null;
  }
}

// লগইন করা ইউজার দরকার; না থাকলে /login এ পাঠাই
export async function requireSession() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  return session;
}

// নির্দিষ্ট role দরকার; ভিন্ন role হলে নিজের ড্যাশবোর্ডে পাঠাই
export async function requireRole(role: Role) {
  const session = await requireSession();
  const currentRole = ((session.user as { role?: Role }).role ?? "user") as Role;
  if (currentRole !== role) redirect(`/dashboard/${currentRole}`);
  return session;
}
