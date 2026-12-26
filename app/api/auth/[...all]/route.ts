import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// BetterAuth-এর সব API রুট (/api/auth/*) এখানে হ্যান্ডেল হয়
export const { GET, POST } = toNextJsHandler(auth);
