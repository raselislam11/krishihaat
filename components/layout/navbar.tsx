// নেভবারের প্লেসহোল্ডার; পরের ধাপে লগইন ও মেনু যোগ হবে
import Link from "next/link";
import { Sprout } from "lucide-react";

export function Navbar() {
  return (
    <header className="border-b bg-background">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <Sprout className="size-5 text-primary" />
          <span>KrishiHaat</span>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/"
            className="font-medium text-foreground transition-colors hover:text-primary"
          >
            Home
          </Link>
          <span className="hidden text-muted-foreground sm:inline">
            Marketplace (coming soon)
          </span>
        </div>
      </nav>
    </header>
  );
}
