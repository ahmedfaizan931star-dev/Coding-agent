import type { Metadata } from "next";
import { DentalSite } from "./site";
import "./dental.css";

const siteUrl = process.env.SITE_URL;

export const metadata: Metadata = {
  title: "Faizan Dental | Dental Clinic Website Demo",
  description: "A Faizan Dental website demo with treatment information, a first-visit guide, and an interactive appointment preview.",
  robots: { index: false },
  openGraph: {
    title: "Faizan Dental",
    description: "A dental clinic website demo for clients.",
    images: siteUrl ? [{ url: "/images/dental/dentist.webp", alt: "Smiling dental professional in a treatment room" }] : undefined,
  },
};

export default function DentalPage() {
  return <DentalSite />;
}
