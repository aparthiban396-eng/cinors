import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tensile Canopy & Steel Structure Design Portfolio",
  description: "View engineered tensile carports, commercial vehicle parking canopies, catenary structures, and stilt parking roofs designed by CINORS across Tamil Nadu.",
  alternates: { canonical: "/showcase/" },
  openGraph: {
    title: "Tensile Canopy & Steel Structure Design Portfolio | CINORS",
    description: "150+ structures engineered across Tamil Nadu. Explore cantilever tensile carports, catenary canopies, and commercial parking designs.",
    url: "https://www.cinors.in/showcase/",
  },
};

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
