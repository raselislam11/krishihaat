"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShoppingBasket,
  Sprout,
  Tractor,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { BD_DISTRICTS } from "@/lib/constants";
import { dashboardPath } from "@/lib/format";
import type { Role } from "@/lib/types";
import { inputClass, labelClass } from "@/lib/ui";

// নতুন অ্যাকাউন্ট তৈরির ফর্ম (Buyer অথবা Farm Operator)
export function RegisterForm({ defaultRole }: { defaultRole: Role }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(defaultRole);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    district: "",
    address: "",
    farmName: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!/^01[3-9]\d{8}$/.test(form.phone.trim())) {
      setError("Enter a valid 11-digit Bangladeshi phone number");
      return;
    }
    if (!form.district) {
      setError("Please select your district");
      return;
    }
    if (form.address.trim().length < 5) {
      setError("Please enter your full address");
      return;
    }
    if (role === "operator" && form.farmName.trim().length < 2) {
      setError("Please enter your farm name");
      return;
    }

    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim(),
        district: form.district,
        address: form.address.trim(),
        farmName: role === "operator" ? form.farmName.trim() : "",
        role,
      });

      if (result.error) {
        setError(result.error.message || "Could not create account");
        return;
      }

      toast.success(
        role === "operator"
          ? "Farm operator account created! Please wait for admin verification."
          : "Account created successfully. Welcome to KrishiHaat!"
      );
      router.push(dashboardPath(role));
      router.refresh();
    } catch {
      setError("Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Sprout className="size-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Join KrishiHaat and pre-order fresh harvests directly from farmers
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role নির্বাচন */}
          <div>
            <span className={labelClass}>I want to join as</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  role === "user"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "hover:bg-muted"
                }`}
              >
                <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
                  <ShoppingBasket className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">Buyer</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Pre-order fresh harvests
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setRole("operator")}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  role === "operator"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "hover:bg-muted"
                }`}
              >
                <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
                  <Tractor className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">Farm Operator</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    List and sell your harvests
                  </span>
                </span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Your full name"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder="Minimum 8 characters"
                  className={`${inputClass} pl-9 pr-10`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirm Password
              </label>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(event) => updateField("confirmPassword", event.target.value)}
                  placeholder="Re-enter password"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone
              </label>
              <input
                id="phone"
                required
                inputMode="numeric"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                placeholder="01XXXXXXXXX"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="district" className={labelClass}>
                District
              </label>
              <select
                id="district"
                required
                value={form.district}
                onChange={(event) => updateField("district", event.target.value)}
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
          </div>

          <div>
            <label htmlFor="address" className={labelClass}>
              Full Address
            </label>
            <textarea
              id="address"
              required
              rows={2}
              value={form.address}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="House, road, area, upazila"
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>

          {role === "operator" && (
            <div>
              <label htmlFor="farmName" className={labelClass}>
                Farm Name <span className="text-red-500">*</span>
              </label>
              <input
                id="farmName"
                required
                value={form.farmName}
                onChange={(event) => updateField("farmName", event.target.value)}
                placeholder="e.g. Rahim Agro Farm"
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                After registration, an admin will verify your operator account
                before you can add harvest batches.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
