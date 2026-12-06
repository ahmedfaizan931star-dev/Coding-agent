import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

const siteUrl = process.env.SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "Sol & Salt | Coastal Mediterranean Kitchen",
  description: "Wood-fired plates, seasonal produce, and long evenings at the table in Lisbon’s Príncipe Real.",
  openGraph: {
    title: "Sol & Salt | Coastal Mediterranean Kitchen",
    description: "Wood-fired plates and long evenings in Lisbon’s Príncipe Real.",
    images: siteUrl ? [{ url: "/images/sea-bass.webp", width: 1536, height: 1024 }] : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
