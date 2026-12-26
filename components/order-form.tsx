"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Loader2,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { BD_DISTRICTS } from "@/lib/constants";
import { formatDate, formatKg, formatTaka, isPastDate } from "@/lib/format";
import type { Batch, Role } from "@/lib/types";
import { inputClass, labelClass } from "@/lib/ui";

type SessionUser = {
  name: string;
  email: string;
  role?: Role;
  phone?: string;
  district?: string;
  address?: string;
};

// ব্যাচের জন্য প্রি-অর্ডার ফর্ম ও SSLCommerz পেমেন্ট শুরু
export function OrderForm({ batch }: { batch: Batch }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const role = user?.role ?? "user";

  const [quantity, setQuantity] = useState(String(batch.minOrderKg));
  // null মানে এখনো ইউজার ফর্মে হাত দেয়নি; তখন session থেকে ডিফল্ট দেখাই
  const [buyerName, setBuyerName] = useState<string | null>(null);
  const [buyerPhone, setBuyerPhone] = useState<string | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState<string | null>(null);
  const [deliveryDistrict, setDeliveryDistrict] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const nameValue = buyerName ?? user?.name ?? "";
  const phoneValue = buyerPhone ?? user?.phone ?? "";
  const addressValue = deliveryAddress ?? user?.address ?? "";
  const districtValue = deliveryDistrict ?? user?.district ?? "";

  const harvestPassed = isPastDate(batch.harvestDate);
  const canOrder =
    batch.status === "open" && batch.availableKg > 0 && !harvestPassed;

  const quantityNumber = Number(quantity);
  const validQuantity =
    Number.isFinite(quantityNumber) &&
    Number.isInteger(quantityNumber) &&
    quantityNumber >= batch.minOrderKg &&
    quantityNumber <= batch.availableKg;

  const subtotal = useMemo(
    () => (Number.isFinite(quantityNumber) ? quantityNumber * batch.pricePerKg : 0),
    [quantityNumber, batch.pricePerKg]
  );
  const total = subtotal + batch.deliveryCharge;

  function changeQuantity(delta: number) {
    const current = Number.isFinite(quantityNumber) ? quantityNumber : batch.minOrderKg;
    const next = Math.min(
      batch.availableKg,
      Math.max(batch.minOrderKg, Math.floor(current) + delta)
    );
    setQuantity(String(next));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!validQuantity) {
      setError(
        `Quantity must be a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg`
      );
      return;
    }
    if (nameValue.trim().length < 2) {
      setError("Please enter the buyer's full name");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(phoneValue.trim())) {
      setError("Enter a valid 11-digit Bangladeshi phone number");
      return;
    }
    if (addressValue.trim().length < 5) {
      setError("Please enter your full delivery address");
      return;
    }
    if (!districtValue) {
      setError("Please select your delivery district");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiFetch<{
        success: boolean;
        gatewayUrl: string;
        order: { _id: string };
      }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch._id,
          quantityKg: quantityNumber,
          buyerName: nameValue.trim(),
          buyerPhone: phoneValue.trim(),
          deliveryAddress: addressValue.trim(),
          deliveryDistrict: districtValue,
        }),
      });

      if (!result.gatewayUrl) {
        throw new Error("Payment gateway did not return a redirect URL");
      }

      // SSLCommerz এর hosted payment পেজে পাঠাই
      window.location.assign(result.gatewayUrl);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create order";
      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-4 space-y-3">
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-primary">
          <Lock className="size-5" />
        </span>
        <h2 className="mt-3 text-lg font-semibold">Login to place an order</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Only buyer accounts can pre-order harvest batches.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link
            href={`/login?next=/batches/${batch._id}`}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Login as Buyer
          </Link>
          <Link
            href="/register"
            className="inline-flex h-10 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
          >
            Create Buyer Account
          </Link>
        </div>
      </div>
    );
  }

  if (role !== "user") {
    return (
      <div className="rounded-2xl border bg-card p-6 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <AlertTriangle className="size-5" />
        </span>
        <h2 className="mt-3 text-lg font-semibold">Buyer account required</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You are logged in as {role === "operator" ? "a farm operator" : "an admin"}.
          Only buyer accounts can place pre-orders.
        </p>
        <Link
          href={role === "admin" ? "/dashboard/admin" : "/dashboard/operator"}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border bg-background px-4 text-sm font-medium hover:bg-muted"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (!canOrder) {
    const reason =
      batch.status !== "open"
        ? `This batch is ${batch.status} and no longer accepts orders.`
        : batch.availableKg <= 0
          ? "This batch is sold out."
          : "The harvest date for this batch has already passed.";
    return (
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <span className="flex size-11 items-center justify-center rounded-full bg-orange-50 text-orange-600">
          <AlertTriangle className="size-5" />
        </span>
        <h2 className="mt-3 text-lg font-semibold">Ordering closed</h2>
        <p className="mt-1 text-sm text-muted-foreground">{reason}</p>
        <Link
          href="/batches"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Browse other batches <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-2">
        <ShoppingBag className="size-5 text-primary" />
        <h2 className="text-lg font-semibold">Pre-order this harvest</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Harvest: {formatDate(batch.harvestDate)} • Available: {formatKg(batch.availableKg)}
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="quantity" className={labelClass}>
            Quantity (kg)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => changeQuantity(-1)}
              className="inline-flex size-10 items-center justify-center rounded-lg border bg-background hover:bg-muted disabled:opacity-40"
              disabled={quantityNumber <= batch.minOrderKg}
            >
              <Minus className="size-4" />
            </button>
            <input
              id="quantity"
              type="number"
              min={batch.minOrderKg}
              max={batch.availableKg}
              step={1}
              required
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={`${inputClass} text-center font-semibold`}
            />
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => changeQuantity(1)}
              className="inline-flex size-10 items-center justify-center rounded-lg border bg-background hover:bg-muted disabled:opacity-40"
              disabled={quantityNumber >= batch.availableKg}
            >
              <Plus className="size-4" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Minimum {batch.minOrderKg} kg, maximum {batch.availableKg} kg (whole numbers only)
          </p>
        </div>

        <div>
          <label htmlFor="buyerName" className={labelClass}>
            Buyer Name
          </label>
          <input
            id="buyerName"
            required
            value={nameValue}
            onChange={(event) => setBuyerName(event.target.value)}
            className={inputClass}
            placeholder="Full name"
          />
        </div>

        <div>
          <label htmlFor="buyerPhone" className={labelClass}>
            Phone Number
          </label>
          <input
            id="buyerPhone"
            required
            inputMode="numeric"
            value={phoneValue}
            onChange={(event) => setBuyerPhone(event.target.value)}
            className={inputClass}
            placeholder="01XXXXXXXXX"
          />
        </div>

        <div>
          <label htmlFor="deliveryDistrict" className={labelClass}>
            Delivery District
          </label>
          <select
            id="deliveryDistrict"
            required
            value={districtValue}
            onChange={(event) => setDeliveryDistrict(event.target.value)}
            className={inputClass}
          >
            <option value="">Select district</option>
            {BD_DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="deliveryAddress" className={labelClass}>
            Delivery Address
          </label>
          <textarea
            id="deliveryAddress"
            required
            rows={2}
            value={addressValue}
            onChange={(event) => setDeliveryAddress(event.target.value)}
            className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            placeholder="House, road, area, upazila"
          />
        </div>
      </div>

      {/* মূল্য হিসাব */}
      <div className="mt-5 space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            {validQuantity ? quantityNumber : 0} kg × {formatTaka(batch.pricePerKg)}
          </span>
          <span className="font-medium">{formatTaka(validQuantity ? subtotal : 0)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Delivery charge</span>
          <span className="font-medium">{formatTaka(batch.deliveryCharge)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-bold text-primary">
          <span>Total payable</span>
          <span>{formatTaka(validQuantity ? total : batch.deliveryCharge)}</span>
        </div>
        {!validQuantity && (
          <p className="text-xs text-red-600">
            Enter a valid whole-number quantity between {batch.minOrderKg} and{" "}
            {batch.availableKg} kg.
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting || !validQuantity}
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Redirecting to payment...
          </>
        ) : (
          <>
            <Lock className="size-4" /> Proceed to Secure Payment
          </>
        )}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <CalendarDays className="size-3.5" />
        Secure payment via SSLCommerz • Stock is confirmed after payment
      </p>
    </form>
  );
}
