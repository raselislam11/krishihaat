import type { Role } from "./types";

// টাকা, তারিখ ও ব্যাজের রঙ দেখানোর ছোট helper functions

export function formatTaka(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

export function formatKg(kg: number) {
  return `${Number(kg || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })} kg`;
}

export function formatDate(value: string | Date | undefined | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

export function daysUntil(value: string | Date) {
  const date = new Date(value);
  const diff = date.getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// তারিখ ইতিমধ্যে পার হয়ে গেছে কিনা
export function isPastDate(value: string | Date | undefined | null) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.getTime() < Date.now();
}

export function getInitials(name?: string) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function roleLabel(role: Role | string) {
  if (role === "admin") return "Admin";
  if (role === "operator") return "Operator";
  return "Buyer";
}

export function roleBadgeClass(role: Role | string) {
  if (role === "admin") return "bg-purple-100 text-purple-700 border-purple-200";
  if (role === "operator") return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-emerald-100 text-emerald-700 border-emerald-200";
}

export function orderStatusClass(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "dispatched":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "delivered":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "failed":
      return "bg-red-100 text-red-700 border-red-200";
    case "cancelled":
      return "bg-gray-100 text-gray-700 border-gray-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export function paymentStatusClass(status: string) {
  switch (status) {
    case "paid":
    case "VALID":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "refund_pending":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "FAILED":
    case "failed":
      return "bg-red-100 text-red-700 border-red-200";
    case "CANCELLED":
      return "bg-gray-100 text-gray-700 border-gray-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export function batchStatusClass(status: string) {
  switch (status) {
    case "dispatched":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "delivered":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "cancelled":
      return "bg-gray-100 text-gray-700 border-gray-200";
    default:
      return "bg-amber-100 text-amber-800 border-amber-200";
  }
}

export function capitalize(value: string) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// role অনুযায়ী ড্যাশবোর্ডের পথ
export function dashboardPath(role: string | undefined | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}
