import type { Metadata } from "next";
import { ReactNode } from "react";
import { BarPulseProvider } from "@/components/BarpulseProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BarPulse — Lounge Operations",
    template: "%s | BarPulse",
  },
  description:
    "Velvet Lounge & Bar live tabs, orders, settlements and secure exits.",
  authors: [{ name: "BarPulse" }],
  openGraph: {
    title: "BarPulse — Lounge Operations",
    description:
      "Velvet Lounge & Bar live tabs, orders, settlements and secure exits.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BarPulse — Lounge Operations",
    description:
      "Velvet Lounge & Bar live tabs, orders, settlements and secure exits.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <BarPulseProvider>{children}</BarPulseProvider>
      </body>
    </html>
  );
}