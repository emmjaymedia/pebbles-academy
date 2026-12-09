import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Pebbles Academy — Learn real tech skills in 5 minutes a day", template: "%s · Pebbles Academy" },
  description:
    "Bite-size lessons in design, networking, AI and cybersecurity. Built for any phone, low data and offline. Pay in Naira when you’re ready.",
  icons: { icon: "/pebbles.svg" },
  openGraph: { siteName: "Pebbles Academy", type: "website", locale: "en_NG" },
};

export const viewport: Viewport = {
  themeColor: "#FBF7F1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={GeistSans.variable}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
