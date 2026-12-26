import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  HandCoins,
  Search,
  ShieldCheck,
  Sprout,
  Tractor,
  Truck,
} from "lucide-react";
import { BatchCard } from "@/components/batch-card";
import { HomeBanner } from "@/components/home-banner";
import { apiGet } from "@/lib/api";
import { CATEGORY_ICONS, CROP_CATEGORIES } from "@/lib/constants";
import type { Batch, PaginatedBatches } from "@/lib/types";

// প্রতি রিকোয়েস্টে সর্বশেষ ব্যাচগুলো দেখাতে dynamic
export const dynamic = "force-dynamic";

const STEPS = [
  {
    icon: Search,
    title: "Browse Harvests",
    text: "Explore upcoming harvest batches from verified farmers across Bangladesh.",
  },
  {
    icon: ClipboardList,
    title: "Pre-order Your Share",
    text: "Choose your quantity and delivery address, then pay securely through SSLCommerz.",
  },
  {
    icon: Tractor,
    title: "Farmers Harvest Fresh",
    text: "Crops are harvested on schedule, packed fresh and dispatched to you.",
  },
  {
    icon: Truck,
    title: "Delivered to Your Door",
    text: "Track your order until fresh harvest reaches your doorstep.",
  },
];

export default async function Home() {
  let featured: Batch[] = [];
  try {
    const data = await apiGet<PaginatedBatches>("/api/batches?limit=6");
    featured = data.batches;
  } catch {
    featured = [];
  }

  return (
    <>
      <HomeBanner />

      {/* ক্যাটাগরি স্ট্রিপ */}
      <section className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 px-4 py-5">
          <span className="text-sm font-medium text-muted-foreground">
            Shop by category:
          </span>
          {CROP_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/batches?category=${encodeURIComponent(category)}`}
              className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm font-medium shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5"
            >
              <span>{CATEGORY_ICONS[category]}</span>
              {category}
            </Link>
          ))}
        </div>
      </section>

      {/* ফিচার্ড ব্যাচ */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Fresh Harvests
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
              Featured harvest batches
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Reserve fresh produce before harvest day. Stock is limited to each
              farmer&apos;s upcoming harvest.
            </p>
          </div>
          <Link
            href="/batches"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all batches
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((batch, index) => (
              <BatchCard key={batch._id} batch={batch} index={index} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed bg-card p-10 text-center">
            <Sprout className="mx-auto size-10 text-primary" />
            <h3 className="mt-3 text-lg font-semibold">
              No open harvests right now
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              New harvests are added regularly. Please check back soon.
            </p>
            <Link
              href="/batches"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Browse all batches <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </section>

      {/* কীভাবে কাজ করে */}
      <section className="border-y bg-emerald-50/60">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Simple & Transparent
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
              How KrishiHaat works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Four easy steps from farm to your family&apos;s table.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-2xl border bg-card p-5 shadow-sm"
              >
                <span className="absolute right-4 top-4 text-3xl font-bold text-primary/10">
                  0{index + 1}
                </span>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* কৃষকদের জন্য CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="overflow-hidden rounded-3xl bg-[#123524] text-emerald-50">
          <div className="grid gap-8 p-8 md:grid-cols-2 md:p-12">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                <Tractor className="size-3.5" />
                For Farmers & Farm Operators
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">
                Sell your harvest before you even pick it
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-emerald-100/80">
                List your upcoming harvest, let buyers pre-order, and get paid
                securely. No middlemen, no wasted produce, fair prices for your
                hard work.
              </p>
              <Link
                href="/register?role=operator"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-300"
              >
                Become an Operator
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: "Verified Operators",
                  text: "Admin verifies every farm operator before batch listing.",
                },
                {
                  icon: HandCoins,
                  title: "Secure Payments",
                  text: "Buyers pay through SSLCommerz; revenue is tracked clearly.",
                },
                {
                  icon: Sprout,
                  title: "Zero Waste",
                  text: "Harvest only what buyers have already reserved.",
                },
                {
                  icon: Truck,
                  title: "Order Management",
                  text: "See buyer details and update dispatch status easily.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <item.icon className="size-5 text-emerald-300" />
                  <h3 className="mt-3 text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-100/75">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
