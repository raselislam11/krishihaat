import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// সাইটের ডিফল্ট টাইটেল ও বর্ণনা
export const metadata: Metadata = {
  title: {
    default: "KrishiHaat | Fresh Harvests, Direct from Farmers",
    template: "%s | KrishiHaat",
  },
  description:
    "KrishiHaat connects Bangladeshi farmers and buyers directly through fresh, pre-ordered harvests.",
};

// পুরো অ্যাপের মূল লেআউট: নেভবার, পেজের কনটেন্ট, ফুটার ও toast
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
