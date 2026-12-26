import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// BetterAuth-এর baseURL ঠিক করি (শেষের "/" বাদ দিয়ে)
const baseURL = (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(
  /\/+$/,
  ""
);

// ডেভেলপমেন্টে hot reload-এ যেন একাধিক MongoClient না তৈরি হয়
const globalForAuth = globalThis as unknown as { authMongoClient?: MongoClient };
const mongoUri =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/krishihaat";
const mongoClient = globalForAuth.authMongoClient ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production") {
  globalForAuth.authMongoClient = mongoClient;
}

const db = mongoClient.db(process.env.MONGODB_DB_NAME || undefined);

// BetterAuth সার্ভার কনফিগ: Mongo adapter, email/password, Google, JWT plugin
export const auth = betterAuth({
  appName: "KrishiHaat",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL],
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      farmName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // কেউ যেন নিজে admin হতে না পারে; role শুধু user/operator এবং isVerified সবসময় false
        before: async (user) => {
          const requestedRole = (user as { role?: unknown }).role;
          const safeRole = requestedRole === "operator" ? "operator" : "user";
          return {
            data: {
              ...user,
              role: safeRole,
              isVerified: false,
            },
          };
        },
      },
      update: {
        // প্রোফাইল আপডেটের সময় role/isVerified পরিবর্তন সম্পূর্ণ বন্ধ
        before: async (user) => {
          const safe = { ...user } as Record<string, unknown>;
          delete safe.role;
          delete safe.isVerified;
          return { data: safe };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
