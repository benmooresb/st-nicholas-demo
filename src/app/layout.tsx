import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import FundraiseUpScript from "@/components/FundraiseUpScript";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "St. Nicholas Orthodox Church",
  description: "Welcome to St. Nicholas Orthodox Church — a community rooted in the ancient faith.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-800 font-sans antialiased">
        <FundraiseUpScript />
        <Nav />
        <main className="flex-1">{children}</main>
        <footer className="bg-stone-900 text-stone-400 text-sm text-center py-6">
          © {new Date().getFullYear()} St. Nicholas Orthodox Church. Glory to God for all things.
        </footer>
      </body>
    </html>
  );
}
