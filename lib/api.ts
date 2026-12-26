// Express সার্ভারের বেস URL ও health রেসপন্সের টাইপ

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

// শেষে থাকা "/" বাদ দিই যেন URL ঠিকভাবে জোড়া লাগে
export const API_URL = rawApiUrl.replace(/\/+$/, "");

export type HealthResponse = {
  status: "ok" | "degraded";
  service: string;
  server: "running";
  uptime: number;
  timestamp: string;
  db: {
    status:
      | "connected"
      | "connecting"
      | "disconnected"
      | "disconnecting"
      | "not_configured"
      | "unknown";
    readyState: number;
  };
};

// সার্ভারের /api/health এন্ডপয়েন্ট থেকে স্বাস্থ্য তথ্য আনি
export async function getHealth(): Promise<
  | { ok: true; data: HealthResponse }
  | { ok: false; error: string }
> {
  try {
    const response = await fetch(`${API_URL}/api/health`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return { ok: false, error: `Server responded with ${response.status}` };
    }

    const data = (await response.json()) as HealthResponse;
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Could not reach the server" };
  }
}
