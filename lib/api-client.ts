"use client";

import { API_URL } from "./api";
import { authClient } from "./auth-client";

// BetterAuth JWT টোকেন আনি (Express API-তে Authorization হেডারে পাঠাব)
export async function getAuthToken(): Promise<string | null> {
  try {
    const result = await authClient.token();
    const token = (result.data as { token?: string } | null)?.token;
    return token ?? null;
  } catch {
    return null;
  }
}

// protected API রিকোয়েস্ট: টোকেন যোগ করি, error হলে message ছুঁড়ে দিই
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();
  const headers = new Headers(options.headers);

  if (typeof options.body === "string") {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    message?: string;
  };

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
