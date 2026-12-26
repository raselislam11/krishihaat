import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
    default: "KrishiHaat",
    template: "%s | KrishiHaat",
  },
  description: "KrishiHaat connects farmers and buyers directly.",
};

// পুরো অ্যাপের মূল লেআউট: নেভবার, পেজের কনটেন্ট ও ফুটার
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
      </body>
    </html>
  );
}
