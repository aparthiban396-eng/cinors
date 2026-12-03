import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tensile Roofing, Steel Warehouses & Fabrication Services",
  description: "Explore engineering-led tensile canopies, PEB steel warehouses, PUF & UPVC insulated roofing, steel pergolas, and structural maintenance across Chennai and Tamil Nadu.",
  alternates: { canonical: "/services/" },
  openGraph: {
    title: "Tensile Roofing, Steel Warehouses & Fabrication Services | CINORS",
    description: "Custom architectural tensile fabric structures, PEB steel warehouses, and weatherproof roofing systems engineered to IS 875 & IS 800.",
    url: "https://www.cinors.in/services/",
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
