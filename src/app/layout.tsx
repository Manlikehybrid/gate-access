import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeClient } from "@/components/ThemeClient";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gate Access",
  description: "One-time gate access codes for estates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans [font-family:var(--font-inter),ui-sans-serif,system-ui]">
        <ThemeClient>{children}</ThemeClient>
      </body>
    </html>
  );
}
