"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  Sprout,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  dashboardPath,
  getInitials,
  roleBadgeClass,
  roleLabel,
} from "@/lib/format";
import type { Role } from "@/lib/types";

type SessionUser = {
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  isVerified?: boolean;
};

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Browse Batches" },
  { href: "/about", label: "About" },
];

// সাইটের মূল নেভবার: sticky, active link, profile dropdown ও mobile menu
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user as SessionUser | undefined;
  const role = user?.role ?? "user";
  const links = [
    ...PUBLIC_LINKS,
    ...(user && role === "user"
      ? [{ href: "/assistant", label: "AI Assistant" }]
      : []),
  ];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    try {
      await authClient.signOut();
      setProfileOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          onClick={() => {
            setMobileOpen(false);
            setProfileOpen(false);
          }}
          className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sprout className="size-5" />
          </span>
          <span>
            Krishi<span className="text-primary">Haat</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {link.href === "/assistant" && <Sparkles className="size-3.5" />}
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
          ) : !user ? (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-expanded={profileOpen}
                className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2.5 text-sm shadow-sm transition-colors hover:bg-muted"
              >
                <UserAvatar image={user.image} name={user.name} className="size-8" />
                <span className="max-w-28 truncate font-medium">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border bg-popover p-2 shadow-lg"
                  >
                    <div className="flex items-center gap-3 border-b px-2 pb-3 pt-1">
                      <UserAvatar
                        image={user.image}
                        name={user.name}
                        className="size-10"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-2 py-2">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${roleBadgeClass(role)}`}
                      >
                        {roleLabel(role)}
                      </span>
                      {role === "operator" && (
                        <span
                          className={`text-[11px] ${
                            user.isVerified ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {user.isVerified ? "Verified" : "Pending verification"}
                        </span>
                      )}
                    </div>

                    <Link
                      href={dashboardPath(role)}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      <LayoutDashboard className="size-4 text-primary" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      <UserRound className="size-4 text-primary" />
                      My Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="size-4" />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((open) => !open)}
          className="inline-flex size-9 items-center justify-center rounded-lg border md:hidden"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t bg-background md:hidden"
          >
            <div className="mx-auto max-w-6xl space-y-1 px-4 py-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive(link.href)
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <div className="border-t pt-3">
                {isPending ? (
                  <div className="h-10 animate-pulse rounded-lg bg-muted" />
                ) : !user ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-10 items-center justify-center rounded-lg border text-sm font-medium"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground"
                    >
                      Register
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-2">
                      <UserAvatar
                        image={user.image}
                        name={user.name}
                        className="size-9"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <span
                          className={`mt-0.5 inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${roleBadgeClass(role)}`}
                        >
                          {roleLabel(role)}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={dashboardPath(role)}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                    >
                      My Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ইউজারের ছবি বা নামের আদ্যক্ষর দেখানো avatar
function UserAvatar({
  image,
  name,
  className = "size-8",
}: {
  image?: string | null;
  name?: string;
  className?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name ?? "User"}
        width={64}
        height={64}
        unoptimized
        className={`${className} rounded-full border object-cover`}
      />
    );
  }
  return (
    <span
      className={`${className} inline-flex items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground`}
    >
      {getInitials(name)}
    </span>
  );
}
