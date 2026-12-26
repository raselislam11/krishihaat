"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Clock3, Loader2, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { LoadingPanel } from "@/components/dashboard/panels";
import { UserAvatar } from "@/components/user-avatar";
import { authClient } from "@/lib/auth-client";
import { BD_DISTRICTS } from "@/lib/constants";
import { roleBadgeClass, roleLabel } from "@/lib/format";

const inputClass =
  "h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-muted disabled:text-muted-foreground";

// নিজের প্রোফাইল আপডেট: name, photo, phone, district, address, farmName
export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  // null মানে এখনো ইউজার কিছু এডিট করেনি, তাই session থেকে মান দেখাই
  const [name, setName] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [district, setDistrict] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [farmName, setFarmName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (isPending || !user) {
    return <LoadingPanel text="Loading your profile..." />;
  }

  const role = (user.role ?? "user") as "user" | "operator" | "admin";
  const isOperator = role === "operator";
  const isVerified = Boolean(user.isVerified);

  const nameValue = name ?? user.name ?? "";
  const imageValue = image ?? user.image ?? "";
  const phoneValue = phone ?? user.phone ?? "";
  const districtValue = district ?? user.district ?? "";
  const addressValue = address ?? user.address ?? "";
  const farmNameValue = farmName ?? user.farmName ?? "";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const trimmedName = nameValue.trim();
    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }

    const trimmedImage = imageValue.trim();
    if (trimmedImage && !/^https?:\/\//i.test(trimmedImage)) {
      setError("Photo URL must start with http:// or https://");
      return;
    }

    setSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
        phone: phoneValue.trim(),
        district: districtValue,
        address: addressValue.trim(),
        ...(isOperator ? { farmName: farmNameValue.trim() } : {}),
      });

      if (updateError) {
        setError(updateError.message || "Could not update profile");
        toast.error(updateError.message || "Could not update profile");
        return;
      }

      await refetch();
      router.refresh();
      toast.success("Profile updated successfully");
    } catch {
      setError("Something went wrong. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="My Profile"
        description="Keep your contact and farm details up to date."
      />

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
        <UserAvatar
          image={/^https?:\/\//i.test(imageValue) ? imageValue : null}
          name={nameValue}
          className="size-16"
        />
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{nameValue || "Your name"}</h2>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleBadgeClass(role)}`}
            >
              {roleLabel(role)}
            </span>
            {isOperator && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  isVerified
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                {isVerified ? (
                  <BadgeCheck className="size-3.5" />
                ) : (
                  <Clock3 className="size-3.5" />
                )}
                {isVerified ? "Verified Operator" : "Verification Pending"}
              </span>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm md:p-6"
      >
        {isOperator && !isVerified && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your operator account is waiting for admin verification. You can update your
            profile now, but adding batches will unlock after verification.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={nameValue}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Email cannot be changed from here.
            </p>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="profile-image" className="mb-1.5 block text-sm font-medium">
              Photo URL
            </label>
            <input
              id="profile-image"
              type="url"
              value={imageValue}
              onChange={(event) => setImage(event.target.value)}
              className={inputClass}
              placeholder="https://example.com/photo.jpg"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-medium">
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phoneValue}
              onChange={(event) => setPhone(event.target.value)}
              className={inputClass}
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div>
            <label htmlFor="profile-district" className="mb-1.5 block text-sm font-medium">
              District
            </label>
            <select
              id="profile-district"
              value={districtValue}
              onChange={(event) => setDistrict(event.target.value)}
              className={inputClass}
            >
              <option value="">Select district</option>
              {BD_DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="profile-address" className="mb-1.5 block text-sm font-medium">
              Address
            </label>
            <input
              id="profile-address"
              type="text"
              value={addressValue}
              onChange={(event) => setAddress(event.target.value)}
              className={inputClass}
              placeholder="Village, road, area"
            />
          </div>

          {isOperator && (
            <div className="md:col-span-2">
              <label htmlFor="profile-farm" className="mb-1.5 block text-sm font-medium">
                Farm Name
              </label>
              <input
                id="profile-farm"
                type="text"
                value={farmNameValue}
                onChange={(event) => setFarmName(event.target.value)}
                className={inputClass}
                placeholder="e.g. Rahim Agro Farm"
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label htmlFor="profile-role" className="mb-1.5 block text-sm font-medium">
              Role
            </label>
            <input
              id="profile-role"
              type="text"
              value={roleLabel(role)}
              disabled
              className={inputClass}
            />
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5" /> Role is managed by the platform and cannot
              be changed.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
