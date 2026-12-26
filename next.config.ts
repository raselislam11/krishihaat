import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // আমার হোস্ট করা ছবি (Unsplash ইত্যাদি) next/image এ ব্যবহারের অনুমতি
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
  // প্রজেক্টের রুট ঠিক করি যেন বাইরের ফাইল স্ক্যান না হয়
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
