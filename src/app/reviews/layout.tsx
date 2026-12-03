import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Feedback & Structural Engineering Reviews",
  description: "Read client feedback on CINORS structural engineering calculations, tensile canopy designs, and roofing project coordination across Tamil Nadu.",
  alternates: { canonical: "/reviews/" },
  openGraph: {
    title: "Client Feedback & Engineering Reviews | CINORS",
    description: "Feedback from commercial builders, facility managers, and property owners across Tamil Nadu.",
    url: "https://www.cinors.in/reviews/",
  },
};

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
