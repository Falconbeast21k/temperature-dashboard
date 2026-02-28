import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Global Temperature Dashboard | Real-time & Historical Data",
  description: "Explore real-time global temperature data from 170+ cities with 10-year historical analysis, predictions, and interactive visualizations.",
  keywords: ["temperature", "weather", "global", "cities", "dashboard", "analytics"],
  authors: [{ name: "Temperature Dashboard" }],
  openGraph: {
    title: "Global Temperature Dashboard",
    description: "Real-time temperature tracking with 10-year historical data",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  maximumScale: 5,
  userScalable: true,
  colorScheme: "light dark",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
