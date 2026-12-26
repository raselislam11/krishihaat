import { requireRole } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

// শুধু buyer অ্যাকাউন্ট এই সেকশনে ঢুকতে পারবে
export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("user");
  return <>{children}</>;
}
