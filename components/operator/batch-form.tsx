"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { BD_DISTRICTS } from "@/lib/constants";
import type { Batch, Crop } from "@/lib/types";

const inputClass =
  "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const labelClass = "mb-1.5 block text-sm font-medium";

function toDateInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

// operator-এর জন্য ব্যাচ তৈরি ও এডিটের শেয়ার্ড ফর্ম
export function BatchForm({
  mode,
  crops = [],
  initialBatch,
  submitLabel,
  onSubmit,
}: {
  mode: "create" | "edit";
  crops?: Crop[];
  initialBatch?: Batch;
  submitLabel: string;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const initialCropId = initialBatch
    ? typeof initialBatch.cropId === "object"
      ? initialBatch.cropId._id
      : String(initialBatch.cropId)
    : "";

  const [cropId, setCropId] = useState(initialCropId);
  const [title, setTitle] = useState(initialBatch?.title ?? "");
  const [description, setDescription] = useState(initialBatch?.description ?? "");
  const [image, setImage] = useState(initialBatch?.image ?? "");
  const [district, setDistrict] = useState(initialBatch?.district ?? "");
  const [harvestDate, setHarvestDate] = useState(
    toDateInput(initialBatch?.harvestDate)
  );
  const [totalKg, setTotalKg] = useState(
    initialBatch ? String(initialBatch.totalKg) : ""
  );
  const [pricePerKg, setPricePerKg] = useState(
    initialBatch ? String(initialBatch.pricePerKg) : ""
  );
  const [minOrderKg, setMinOrderKg] = useState(
    initialBatch ? String(initialBatch.minOrderKg) : ""
  );
  const [deliveryCharge, setDeliveryCharge] = useState(
    initialBatch ? String(initialBatch.deliveryCharge) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const activeCrops = crops.filter((crop) => crop.isActive);
  const editCropName = initialBatch
    ? typeof initialBatch.cropId === "object"
      ? initialBatch.cropId.name
      : initialBatch.cropName
    : "";
  const soldKg = initialBatch ? initialBatch.totalKg - initialBatch.availableKg : 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (mode === "create" && !cropId) {
      setError("Please select a crop");
      return;
    }
    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters");
      return;
    }
    if (!description.trim()) {
      setError("Description is required");
      return;
    }
    if (!district) {
      setError("Please select a district");
      return;
    }
    if (!harvestDate) {
      setError("Harvest date is required");
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosenDate = new Date(harvestDate);
    if (Number.isNaN(chosenDate.getTime())) {
      setError("Invalid harvest date");
      return;
    }
    if (chosenDate < today) {
      setError("Harvest date cannot be in the past");
      return;
    }

    const total = Number(totalKg);
    const price = Number(pricePerKg);
    const minOrder = Number(minOrderKg);
    const delivery = Number(deliveryCharge);

    if (!Number.isInteger(total) || total < 1) {
      setError("Total kg must be a whole number of at least 1");
      return;
    }
    if (mode === "edit" && total < soldKg) {
      setError(`Total kg cannot be less than already sold quantity (${soldKg} kg)`);
      return;
    }
    if (!Number.isFinite(price) || price < 1) {
      setError("Price per kg must be at least 1");
      return;
    }
    if (!Number.isInteger(minOrder) || minOrder < 1) {
      setError("Minimum order must be a whole number of at least 1 kg");
      return;
    }
    if (minOrder > total) {
      setError("Minimum order cannot be more than total kg");
      return;
    }
    if (!Number.isFinite(delivery) || delivery < 0) {
      setError("Delivery charge cannot be negative");
      return;
    }
    if (image.trim() && !/^https?:\/\//i.test(image.trim())) {
      setError("Image URL must start with http:// or https://");
      return;
    }

    const payload: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim(),
      image: image.trim(),
      district,
      harvestDate,
      totalKg: total,
      pricePerKg: price,
      minOrderKg: minOrder,
      deliveryCharge: delivery,
    };
    if (mode === "create") payload.cropId = cropId;

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save batch";
      setError(message);
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm md:p-6"
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="batch-crop" className={labelClass}>
            Crop
          </label>
          {mode === "create" ? (
            <select
              id="batch-crop"
              value={cropId}
              onChange={(event) => setCropId(event.target.value)}
              className={inputClass}
              required
            >
              <option value="">Select a crop</option>
              {activeCrops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </select>
          ) : (
            <>
              <input
                id="batch-crop"
                type="text"
                value={editCropName}
                disabled
                className={`${inputClass} disabled:bg-muted disabled:text-muted-foreground`}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Crop cannot be changed after creation.
              </p>
            </>
          )}
        </div>

        <div>
          <label htmlFor="batch-title" className={labelClass}>
            Batch Title
          </label>
          <input
            id="batch-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={inputClass}
            placeholder="e.g. Dinajpur Langra Mango — 150 kg"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="batch-description" className={labelClass}>
            Description
          </label>
          <textarea
            id="batch-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
            placeholder="Tell buyers about the harvest, freshness and how it will be packed."
            required
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="batch-image" className={labelClass}>
            Image URL <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="batch-image"
            type="url"
            value={image}
            onChange={(event) => setImage(event.target.value)}
            className={inputClass}
            placeholder="https://example.com/harvest.jpg"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Leave empty to use the selected crop&apos;s default image.
          </p>
        </div>

        <div>
          <label htmlFor="batch-district" className={labelClass}>
            District
          </label>
          <select
            id="batch-district"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select district</option>
            {BD_DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="batch-harvest" className={labelClass}>
            Harvest Date
          </label>
          <input
            id="batch-harvest"
            type="date"
            value={harvestDate}
            onChange={(event) => setHarvestDate(event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="batch-total" className={labelClass}>
            Total Quantity (kg)
          </label>
          <input
            id="batch-total"
            type="number"
            min={1}
            step={1}
            value={totalKg}
            onChange={(event) => setTotalKg(event.target.value)}
            className={inputClass}
            placeholder="150"
            required
          />
          {mode === "edit" && (
            <p className="mt-1 text-xs text-muted-foreground">
              Already sold: {soldKg} kg. Total cannot go below this.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="batch-price" className={labelClass}>
            Price per kg (৳)
          </label>
          <input
            id="batch-price"
            type="number"
            min={1}
            step="0.01"
            value={pricePerKg}
            onChange={(event) => setPricePerKg(event.target.value)}
            className={inputClass}
            placeholder="85"
            required
          />
        </div>

        <div>
          <label htmlFor="batch-min" className={labelClass}>
            Minimum Order (kg)
          </label>
          <input
            id="batch-min"
            type="number"
            min={1}
            step={1}
            value={minOrderKg}
            onChange={(event) => setMinOrderKg(event.target.value)}
            className={inputClass}
            placeholder="5"
            required
          />
        </div>

        <div>
          <label htmlFor="batch-delivery" className={labelClass}>
            Delivery Charge (৳)
          </label>
          <input
            id="batch-delivery"
            type="number"
            min={0}
            step="0.01"
            value={deliveryCharge}
            onChange={(event) => setDeliveryCharge(event.target.value)}
            className={inputClass}
            placeholder="60"
            required
          />
        </div>
      </div>

      {mode === "create" && activeCrops.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No active crops are available right now. Please ask an admin to create or activate
          a crop first.
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || (mode === "create" && activeCrops.length === 0)}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" />}
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
