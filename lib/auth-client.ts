"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

// ক্লায়েন্ট সাইড BetterAuth: সেশন, সাইন-ইন/আউট ও JWT টোকেন
export const authClient = createAuthClient({
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});

export type ClientSession = typeof authClient.$Infer.Session;
