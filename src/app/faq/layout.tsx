import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tensile Roofing & Steel Structure FAQs",
  description: "Answers to common questions about PVDF tensile membranes, IS 875 wind resistance, PUF insulated roofing, steel warehouse spans, and pricing in Tamil Nadu.",
  alternates: { canonical: "/faq/" },
  openGraph: {
    title: "Tensile Roofing & Steel Structure FAQs | CINORS",
    description: "Everything you need to know about engineering-led tensile canopies, steel sheds, and roofing systems in Tamil Nadu.",
    url: "https://www.cinors.in/faq/",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does CINORS handle the project from start to finish?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our qualified structural engineers calculate wind loads and connection details to IS codes (IS 875 & IS 800), oversee blueprint-governed steel fabrication, and coordinate safe on-site erection and handover.",
      },
    },
    {
      "@type": "Question",
      "name": "How durable are tensile fabric roofs in Tamil Nadu's monsoon and winds?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our tensile roofs use architectural PVDF membranes engineered to Indian Standard IS 875 wind velocity codes, designed to withstand monsoon storms, deflect UV radiation, and shed rainwater rapidly.",
      },
    },
    {
      "@type": "Question",
      "name": "How is pricing calculated for roofing and steel structures?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Pricing is based on square footage, required clear span, steel tonnage, and selected roofing material (Tensile, PUF, UPVC, Tile, Pergola, or GI).",
      },
    },
  ],
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  );
}
