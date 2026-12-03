import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Get a Free Roofing & Steel Structure Project Estimate",
  description: "Request an engineering-backed quote for tensile roofing, carports, PEB sheds, PUF panels, or pergolas in Chennai and Tamil Nadu. Fast response within 24 hours.",
  alternates: { canonical: "/get-quote/" },
  openGraph: {
    title: "Get a Free Roofing & Steel Structure Estimate | CINORS",
    description: "Share your dimensions and location in Tamil Nadu to receive an itemized engineering and execution estimate.",
    url: "https://www.cinors.in/get-quote/",
  },
};

export default function GetQuoteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
