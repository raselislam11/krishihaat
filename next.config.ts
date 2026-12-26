import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
