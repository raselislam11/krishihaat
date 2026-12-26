"use client";

import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, Sprout, Weight } from "lucide-react";
import { CATEGORY_ICONS } from "@/lib/constants";
import { daysUntil, formatDate, formatKg, formatTaka } from "@/lib/format";
import type { Batch } from "@/lib/types";

// একটি হারভেস্ট ব্যাচের কার্ড (হোম ও ব্রাউজ পেজে ব্যবহৃত)
export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const daysLeft = daysUntil(batch.harvestDate);
  const isUrgent = daysLeft >= 0 && daysLeft <= 3;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
      whileHover={{ y: -5 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-lg"
    >
      <Link
        href={`/batches/${batch._id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-emerald-50"
      >
        {batch.image ? (
          <Image
            src={batch.image}
            alt={batch.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">
            {CATEGORY_ICONS[batch.category] ?? "🌱"}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur">
          {CATEGORY_ICONS[batch.category]} {batch.category}
        </span>
        {isUrgent && (
          <span className="absolute right-3 top-3 rounded-full bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Harvest in {Math.max(daysLeft, 0)}d
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/batches/${batch._id}`}>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {batch.title}
          </h3>
        </Link>

        <div className="mt-2 space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <Sprout className="size-4 shrink-0 text-primary" />
            <span className="truncate">{batch.farmName || batch.operatorName}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0 text-primary" />
            {batch.district}
          </p>
          <p className="flex items-center gap-1.5">
            <CalendarDays className="size-4 shrink-0 text-primary" />
            Harvest: {formatDate(batch.harvestDate)}
          </p>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2 border-t pt-3">
          <div>
            <p className="text-lg font-bold text-primary">
              {formatTaka(batch.pricePerKg)}
              <span className="text-xs font-normal text-muted-foreground"> /kg</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Weight className="size-3.5" />
              {formatKg(batch.availableKg)} available
            </p>
          </div>
          <span className="rounded-lg bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
            Min {batch.minOrderKg} kg
          </span>
        </div>

        <Link
          href={`/batches/${batch._id}`}
          className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          View Details
        </Link>
      </div>
    </motion.article>
  );
}
