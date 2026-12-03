import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Why Choose CINORS | Structural Engineering Across Tamil Nadu",
  description: "150+ structures engineered across Tamil Nadu. Discover why clients choose IS 875 wind-load engineering and blueprint-governed fabrication over local thumb-rule contractors.",
  alternates: { canonical: "/why-us/" },
  openGraph: {
    title: "Why Choose CINORS | Structural Engineering Across Tamil Nadu",
    description: "IS 875 wind velocity calculations, IS 800 steel connection design, and single-point engineering accountability.",
    url: "https://www.cinors.in/why-us/",
  },
};

export default function WhyUsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
