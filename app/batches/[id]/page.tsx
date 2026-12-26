import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  ShieldCheck,
  Sprout,
  Truck,
  UserRound,
  Weight,
} from "lucide-react";
import { OrderForm } from "@/components/order-form";
import { apiGet } from "@/lib/api";
import { CATEGORY_ICONS } from "@/lib/constants";
import {
  batchStatusClass,
  capitalize,
  daysUntil,
  formatDate,
  formatKg,
  formatTaka,
  isPastDate,
} from "@/lib/format";
import type { Batch } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Batch Details" };

export default async function BatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let batch: Batch | null = null;
  let loadError = "";

  try {
    const data = await apiGet<{ success: boolean; batch: Batch }>(
      `/api/batches/${encodeURIComponent(id)}`
    );
    batch = data.batch;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load batch";
    if (message.toLowerCase().includes("not found")) {
      notFound();
    }
    loadError = message;
  }

  if (!batch) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-4xl">🌱</p>
        <h1 className="mt-3 text-2xl font-bold">Could not load this harvest</h1>
        <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
        <Link
          href="/batches"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Batches
        </Link>
      </div>
    );
  }

  const daysLeft = daysUntil(batch.harvestDate);
  const harvestPassed = isPastDate(batch.harvestDate);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" /> Back to all batches
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Left: batch details */}
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border bg-emerald-50 shadow-sm">
            {batch.image ? (
              <Image
                src={batch.image}
                alt={batch.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-7xl">
                {CATEGORY_ICONS[batch.category] ?? "🌱"}
              </div>
            )}
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur">
                {CATEGORY_ICONS[batch.category]} {batch.category}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${batchStatusClass(batch.status)}`}
              >
                {capitalize(batch.status)}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              {batch.title}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-primary" /> {batch.district}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sprout className="size-4 text-primary" />
                {batch.farmName || batch.operatorName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-primary" />
                Harvest: {formatDate(batch.harvestDate)}
                {!harvestPassed && batch.status === "open" && (
                  <span className="font-medium text-emerald-700">
                    ({daysLeft <= 0 ? "Today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`})
                  </span>
                )}
              </span>
            </p>

            <div className="mt-5 rounded-2xl border bg-card p-5 shadow-sm">
              <h2 className="text-base font-semibold">About this harvest</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {batch.description}
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <InfoTile
                icon={<Weight className="size-5" />}
                label="Available stock"
                value={formatKg(batch.availableKg)}
                hint={`Total harvest ${formatKg(batch.totalKg)}`}
              />
              <InfoTile
                icon={<Package className="size-5" />}
                label="Minimum order"
                value={`${batch.minOrderKg} kg`}
                hint="Whole kg only"
              />
              <InfoTile
                icon={<Truck className="size-5" />}
                label="Delivery charge"
                value={formatTaka(batch.deliveryCharge)}
                hint="Added at checkout"
              />
              <InfoTile
                icon={<CalendarDays className="size-5" />}
                label="Harvest date"
                value={formatDate(batch.harvestDate)}
                hint={harvestPassed ? "Harvest date passed" : "Fresh on harvest day"}
              />
              <InfoTile
                icon={<Sprout className="size-5" />}
                label="Crop"
                value={batch.cropName}
                hint={batch.category}
              />
              <InfoTile
                icon={<UserRound className="size-5" />}
                label="Farm operator"
                value={batch.operatorName}
                hint={batch.farmName || "Verified farmer"}
              />
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <p>
                <span className="font-semibold">Safe pre-order:</span> your
                payment is processed securely by SSLCommerz. Stock is reserved
                only after successful payment validation. If the batch sells out
                before confirmation, your payment is marked for refund.
              </p>
            </div>
          </div>
        </div>

        {/* Right: order form */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <OrderForm batch={batch} />
        </div>
      </div>
    </div>
  );
}

function InfoTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold">{value}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
