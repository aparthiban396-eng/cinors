import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "4-Stage Structural Engineering & Roofing Execution Process",
  description: "See CINORS' structured 4-stage workflow: IS 875 site calculations, blueprint-governed steel fabrication, supervised erection, and quality handover.",
  alternates: { canonical: "/process/" },
  openGraph: {
    title: "4-Stage Structural Engineering & Erection Process | CINORS",
    description: "From structural calculations and 3D modeling to fabrication oversight and safe on-site erection across Tamil Nadu.",
    url: "https://www.cinors.in/process/",
  },
};

export default function ProcessLayout({ children }: { children: React.ReactNode }) {
  return children;
}
