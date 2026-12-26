"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Pencil, Plus, Power, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { apiFetch } from "@/lib/api-client";
import { CROP_CATEGORIES, type CropCategory } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { useApiData } from "@/lib/use-api";
import type { Crop } from "@/lib/types";

const inputClass =
  "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const labelClass = "mb-1.5 block text-sm font-medium";

// admin-এর crop তৈরি/এডিট মডাল
function CropModal({
  crop,
  onClose,
  onSaved,
}: {
  crop?: Crop;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(crop?.name ?? "");
  const [category, setCategory] = useState<string>(crop?.category ?? "");
  const [image, setImage] = useState(crop?.image ?? "");
  const [season, setSeason] = useState(crop?.season ?? "");
  const [description, setDescription] = useState(crop?.description ?? "");
  const [isActive, setIsActive] = useState(crop?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Crop name must be at least 2 characters");
      return;
    }
    if (!category) {
      setError("Please select a category");
      return;
    }
    if (!season.trim()) {
      setError("Season is required");
      return;
    }
    if (!description.trim()) {
      setError("Description is required");
      return;
    }
    if (image.trim() && !/^https?:\/\//i.test(image.trim())) {
      setError("Image URL must start with http:// or https://");
      return;
    }

    const payload = {
      name: name.trim(),
      category: category as CropCategory,
      image: image.trim(),
      season: season.trim(),
      description: description.trim(),
      isActive,
    };

    setSaving(true);
    try {
      if (crop) {
        await apiFetch(`/api/crops/${crop._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Crop updated successfully");
      } else {
        await apiFetch("/api/crops", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Crop created successfully");
      }
      onSaved();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save crop";
      setError(message);
      toast.error(message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-background p-5 shadow-xl md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{crop ? "Edit Crop" : "Add Crop"}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 items-center justify-center rounded-lg border hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="crop-name" className={labelClass}>
              Crop Name
            </label>
            <input
              id="crop-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder="e.g. Langra Mango"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="crop-category" className={labelClass}>
                Category
              </label>
              <select
                id="crop-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
                required
              >
                <option value="">Select category</option>
                {CROP_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="crop-season" className={labelClass}>
                Season
              </label>
              <input
                id="crop-season"
                type="text"
                value={season}
                onChange={(event) => setSeason(event.target.value)}
                className={inputClass}
                placeholder="e.g. Summer"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="crop-image" className={labelClass}>
              Image URL
            </label>
            <input
              id="crop-image"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              className={inputClass}
              placeholder="https://example.com/crop.jpg"
            />
          </div>

          <div>
            <label htmlFor="crop-description" className={labelClass}>
              Description
            </label>
            <textarea
              id="crop-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
              placeholder="Short description of this crop."
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="size-4 accent-primary"
            />
            Active (operators can create batches with this crop)
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center rounded-xl border bg-background px-4 text-sm font-medium hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              {saving ? "Saving..." : crop ? "Save Changes" : "Create Crop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// admin: crop list + modal CRUD + activate/deactivate
export default function AdminCropsPage() {
  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    crops: Crop[];
  }>("/api/crops");

  const [modal, setModal] = useState<
    { mode: "create" } | { mode: "edit"; crop: Crop } | null
  >(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const crops = data?.crops ?? [];

  async function toggleActive(crop: Crop) {
    setBusyId(crop._id);
    try {
      await apiFetch(`/api/crops/${crop._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      toast.success(
        !crop.isActive ? "Crop activated" : "Crop deactivated"
      );
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update crop");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteCrop(crop: Crop) {
    if (!window.confirm(`Delete "${crop.name}"? Crops used by any batch cannot be deleted.`)) {
      return;
    }
    setBusyId(crop._id);
    try {
      await apiFetch(`/api/crops/${crop._id}`, { method: "DELETE" });
      toast.success("Crop deleted");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete crop");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Crops"
        description="Crops are the master list operators choose from when creating batches."
        action={
          <button
            type="button"
            onClick={() => setModal({ mode: "create" })}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" /> Add Crop
          </button>
        }
      />

      {loading && <LoadingPanel text="Loading crops..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && crops.length === 0 && (
        <EmptyPanel
          emoji="🌱"
          title="No crops yet"
          text="Add your first crop so operators can start listing harvests."
          action={
            <button
              type="button"
              onClick={() => setModal({ mode: "create" })}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              <Plus className="size-4" /> Add Crop
            </button>
          }
        />
      )}

      {!loading && !error && crops.length > 0 && (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Crop</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Season</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {crops.map((crop) => {
                  const busy = busyId === crop._id;
                  return (
                    <tr key={crop._id} className="align-top hover:bg-muted/30">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {crop.image ? (
                            <Image
                              src={crop.image}
                              alt={crop.name}
                              width={44}
                              height={44}
                              unoptimized
                              className="size-11 shrink-0 rounded-lg border object-cover"
                            />
                          ) : (
                            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-lg">
                              🌿
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium">{crop.name}</p>
                            <p className="line-clamp-1 max-w-64 text-xs text-muted-foreground">
                              {crop.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">{crop.category}</td>
                      <td className="px-4 py-3.5">{crop.season}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            crop.isActive
                              ? "border-emerald-200 bg-emerald-100 text-emerald-700"
                              : "border-gray-200 bg-gray-100 text-gray-600"
                          }`}
                        >
                          {crop.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        {formatDate(crop.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setModal({ mode: "edit", crop })}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted"
                          >
                            <Pencil className="size-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => toggleActive(crop)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border bg-background px-2.5 text-xs font-medium hover:bg-muted disabled:opacity-50"
                          >
                            <Power className="size-3.5" />
                            {crop.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => deleteCrop(crop)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-background px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            {busy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <CropModal
          key={modal.mode === "edit" ? modal.crop._id : "create"}
          crop={modal.mode === "edit" ? modal.crop : undefined}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
