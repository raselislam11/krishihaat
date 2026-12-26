"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Truck } from "lucide-react";

// হোম পেজের অ্যানিমেটেড ব্যানার
export function HomeBanner() {
  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-br from-emerald-50 via-[#fbf8ec] to-amber-50">
      <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-amber-200/40 blur-3xl" />

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm">
            <Sparkles className="size-3.5" />
            Farm-fresh, pre-ordered harvests
          </span>

          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            From the farm to your home,{" "}
            <span className="text-primary">before harvest day</span>
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            KrishiHaat lets you pre-order fresh crops, fish, honey and dairy
            directly from verified local farmers. Know your farmer, know your
            harvest.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/batches"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md"
            >
              Browse Harvests
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/register?role=operator"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 text-sm font-semibold text-emerald-800 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <Leaf className="size-4" />
              Sell Your Harvest
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" /> Verified farmers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-4 text-primary" /> Harvest-day delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Leaf className="size-4 text-primary" /> No middlemen
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="relative mx-auto w-full max-w-md"
        >
          <div className="relative rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-xl backdrop-blur">
            <div className="grid grid-cols-2 gap-3">
              {[
                { emoji: "🥭", label: "Mango", sub: "Rajshahi", tone: "bg-amber-50" },
                { emoji: "🐟", label: "Rui Fish", sub: "Khulna", tone: "bg-sky-50" },
                { emoji: "🍯", label: "Honey", sub: "Sundarbans", tone: "bg-yellow-50" },
                { emoji: "🌾", label: "Miniket Rice", sub: "Naogaon", tone: "bg-lime-50" },
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 3.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: index * 0.35,
                  }}
                  className={`rounded-2xl ${item.tone} p-4`}
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <p className="mt-2 text-sm font-semibold">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-600 p-4 text-white">
              <div>
                <p className="text-xs text-emerald-100">Pre-order now</p>
                <p className="text-sm font-semibold">Fresh harvest reserved for you</p>
              </div>
              <Truck className="size-7 text-emerald-100" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
