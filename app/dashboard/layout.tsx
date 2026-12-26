import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireSession } from "@/lib/auth-server";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

// সব ড্যাশবোর্ড পেজের শেয়ার্ড লেআউট (login বাধ্যতামূলক)
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const user = session.user as {
    name: string;
    email: string;
    image?: string | null;
    role?: Role;
    isVerified?: boolean;
  };

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: (user.role ?? "user") as Role,
        isVerified: Boolean(user.isVerified),
      }}
    >
      {children}
    </DashboardShell>
  );
}
