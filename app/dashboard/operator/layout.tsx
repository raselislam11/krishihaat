import { requireRole } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

// শুধু operator অ্যাকাউন্ট এই সেকশনে ঢুকতে পারবে
export default async function OperatorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("operator");
  return <>{children}</>;
}
