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
  title: "CINORS | Roofing, Steel Buildings, Fabrication & Erection in Tamil Nadu",
  description: "Over 150+ strong and durable structures completed across Tamil Nadu. CINORS directly undertakes turnkey roofing and steel structures: design, fabrication, erection, maintenance, and repair for residential, commercial, and industrial projects.",
  keywords: [
    "Roofing Contractors Tamil Nadu",
    "Steel Structures Fabrication",
    "Steel Erection Tamil Nadu",
    "Tensile Roofing Chennai",
    "Warehouse Construction",
    "Factory Sheds",
    "Pre Engineered Buildings PEB",
    "Mangalore Tile Roofing",
    "PUF Insulated Roofing Panels",
    "UPVC Roofing",
    "Pergola Terracotta",
    "Shingles Roofing",
    "Roof Maintenance and Repair",
    "Commercial Vehicle Parking Canopies",
    "CINORS",
    "CINORS Structural Engineering"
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
    title: "CINORS | Roofing, Steel Buildings, Fabrication & Erection",
    description: "150+ durable structures completed. Direct end-to-end execution: design, shop fabrication, on-site erection, maintenance & repair across Tamil Nadu.",
    url: "https://cinors.com",
    siteName: "CINORS",
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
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
      <body
        className="antialiased min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
