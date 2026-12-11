import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Buckle Up Academy — Practical Tech & Career Skills",
    template: "%s | Buckle Up Academy",
  },
  description:
    "Structured 12-week hard-skill courses and free self-paced soft-skill courses built for practical, job-ready learning.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#16213D",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen overflow-x-hidden bg-background font-sans text-body text-slate-body antialiased">
        {children}
      </body>
    </html>
  );
}
