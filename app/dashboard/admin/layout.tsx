import { requireRole } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

// শুধু admin অ্যাকাউন্ট এই সেকশনে ঢুকতে পারবে
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("admin");
  return <>{children}</>;
}
