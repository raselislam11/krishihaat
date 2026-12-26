import Link from "next/link";
import { Mail, MapPin, Phone, Sprout } from "lucide-react";
import { CROP_CATEGORIES } from "@/lib/constants";

// সাইটের ফুটার: লোগো, লিংক, ক্যাটাগরি, যোগাযোগ ও সোশ্যাল আইকন
export function Footer() {
  return (
    <footer className="border-t bg-[#123524] text-emerald-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
              <Sprout className="size-5" />
            </span>
            <span>
              Krishi<span className="text-emerald-300">Haat</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-emerald-100/80">
            Connecting Bangladeshi farmers directly with buyers through fresh,
            pre-ordered harvests. Fair prices, real farms, better food.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="inline-flex size-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20"
            >
              {/* নতুন X লোগো */}
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="inline-flex size-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20"
            >
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.3-.04-1.3-.13-2.45-.13-2.4 0-4.05 1.47-4.05 4.17V9.9H7.5V13h2.7v8h3.3z" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex size-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4 fill-none stroke-current stroke-2"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" className="fill-current" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-emerald-200">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/batches" className="transition-colors hover:text-white">
                Browse Batches
              </Link>
            </li>
            <li>
              <Link href="/about" className="transition-colors hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/register?role=operator" className="transition-colors hover:text-white">
                Become an Operator
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition-colors hover:text-white">
                Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-emerald-200">
            Categories
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-emerald-100/85">
            {CROP_CATEGORIES.map((category) => (
              <li key={category}>
                <Link
                  href={`/batches?category=${encodeURIComponent(category)}`}
                  className="transition-colors hover:text-white"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-emerald-200">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-emerald-100/85">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-300" />
              Dhanmondi, Dhaka, Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-emerald-300" />
              +880 1700-000000
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-emerald-300" />
              hello@krishihaat.com
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-emerald-100/70 sm:flex-row">
          <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
          <p>Fresh from the farm, straight to you.</p>
        </div>
      </div>
    </footer>
  );
}
