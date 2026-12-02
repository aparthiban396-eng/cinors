import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "Tensile Roofing & Steel Structures in Chennai & Tamil Nadu | CINORS",
  description: "Structural engineer-led tensile roofing, canopy fabrication, and steel structure erection across Chennai and Tamil Nadu. 150+ structures engineered to IS standards. Get a free project estimate.",
  keywords: [
    "Tensile Roofing in Chennai",
    "Tensile Structure Manufacturers in Chennai",
    "Tensile Roofing Contractors in Tamil Nadu",
    "Tensile Structure Design and Fabrication",
    "Tensile Car Parking Shed Chennai",
    "Structural Engineering Services in Tamil Nadu",
    "Tensile Fabrication and Erection",
    "PEB Steel Buildings Chennai",
    "PUF Panel Roofing Contractors Tamil Nadu",
    "Commercial Canopy Fabrication",
    "CINORS",
    "CINORS Engineering"
  ],
  authors: [{ name: "CINORS" }],
  creator: "CINORS",
  publisher: "CINORS",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  openGraph: {
    title: "Tensile Roofing & Steel Structures in Tamil Nadu | CINORS",
    description: "150+ structures engineered to IS standards. Direct engineering-led tensile canopy design, steel fabrication, and on-site erection across Tamil Nadu.",
    url: "https://cinors.in",
    siteName: "CINORS",
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "name": "CINORS",
  "image": "https://cinors.in/images/tensile-canopy-hero.jpg",
  "description": "Structural engineer-led tensile roofing, steel structure design, fabrication coordination, and on-site erection across Chennai and Tamil Nadu.",
  "url": "https://cinors.in",
  "telephone": "+91-9445095570",
  "email": "contact@cinors.in",
  "areaServed": [
    {
      "@type": "AdministrativeArea",
      "name": "Tamil Nadu"
    },
    {
      "@type": "City",
      "name": "Chennai"
    },
    {
      "@type": "City",
      "name": "Coimbatore"
    },
    {
      "@type": "City",
      "name": "Madurai"
    },
    {
      "@type": "City",
      "name": "Trichy"
    },
    {
      "@type": "City",
      "name": "Salem"
    }
  ],
  "knowsAbout": [
    "Tensile Membrane Structures",
    "Tensile Car Parking Canopies",
    "IS 875 Wind Load Engineering",
    "Pre-Engineered Buildings PEB",
    "Structural Steel Fabrication",
    "All-Weather Roofing Systems"
  ],
  "sameAs": [
    "https://www.facebook.com/profile.php?id=61596786736859",
    "https://www.instagram.com/cinorsstructures/"
  ],
  "priceRange": "$$"
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#081c3a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable} scroll-smooth`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className="antialiased min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
