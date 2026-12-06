import type { Metadata } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

const siteUrl = process.env.SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "Soul Restaurant | Modern Mediterranean in Lisbon",
  description: "Wood-fired plates, seasonal produce, and long evenings at the table in Lisbon’s Príncipe Real.",
  openGraph: {
    title: "Soul Restaurant | Modern Mediterranean in Lisbon",
    description: "Wood-fired plates and long evenings in Lisbon’s Príncipe Real.",
    images: siteUrl ? [{ url: "/images/soul-hero.webp", width: 1983, height: 793, alt: "A candlelit table at Soul Restaurant" }] : undefined,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
