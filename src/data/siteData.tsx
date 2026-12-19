import React from "react";
import {
  Layers,
  FileText,
  Compass,
  Home,
  Paintbrush,
  ArrowUpRight,
  Ruler,
  ShieldCheck,
  Sparkles,
  Clock,
  ThumbsUp,
  MessageSquare,
} from "lucide-react";
import {
  ServiceCard,
  TrustCard,
  ProcessStep,
  ShowcaseItem,
  FAQItem,
  Review,
} from "@/types";

export const siteConfig = {
  name: "CINORS",
  phone: "9445095570",
  formattedPhone: "+91 94450 95570",
  email: "contact@cinors.in",
  office: "Chennai & Key Hubs Across Tamil Nadu",
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61596786736859",
    instagram: "https://www.instagram.com/cinorsstructures/",
  },
  getWhatsAppUrl: (msg?: string) => {
    const text = msg || "Hi CINORS, I would like to get a free consultation and quote for my roofing / steel structure project.";
    return `https://wa.me/919445095570?text=${encodeURIComponent(text)}`;
  },
};

/** Fires Google Ads and Meta Pixel lead conversion events if loaded. */
export function reportLeadConversion(sourceUrl?: string) {
  if (typeof window === "undefined") return;
  const win = window as Window & {
    gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
    gtag_report_conversion?: (url?: string) => boolean;
    fbq?: (command: string, event: string, params?: Record<string, unknown>) => void;
  };
  win.gtag_report_conversion?.();
  win.fbq?.("track", "Lead");
  if (sourceUrl) {
    win.gtag?.("event", "generate_lead", { page_location: sourceUrl });
  }
}

/** Fires Meta Pixel Contact and GA4 contact events for blog CTA clicks. */
export function reportContactConversion(method: "whatsapp" | "phone", sourceUrl?: string) {
  if (typeof window === "undefined") return;
  const win = window as Window & {
    gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
    fbq?: (command: string, event: string, params?: Record<string, unknown>) => void;
  };
  win.fbq?.("track", "Contact", { content_name: method, ...(sourceUrl ? { page_location: sourceUrl } : {}) });
  win.gtag?.("event", "contact", { method, ...(sourceUrl ? { page_location: sourceUrl } : {}) });
}

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "Why Us", href: "/why-us/" },
  { label: "Process", href: "/process/" },
  { label: "Showcase", href: "/showcase/" },
  { label: "Get Quote", href: "/get-quote/" },
  { label: "Reviews", href: "/reviews/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Blog", href: "/blog/" },
];

export const trustCards: TrustCard[] = [
  {
    title: "Structural Engineer-Led",
    icon: <Ruler className="w-6 h-6 text-orange-500" />,
    desc: "Every project is designed, calculated, and supervised by qualified structural engineers to IS standards — eliminating risky guesswork.",
  },
  {
    title: "Cyclone & Wind Load Design",
    icon: <ShieldCheck className="w-6 h-6 text-orange-500" />,
    desc: "Engineered to IS 875 wind velocity codes for inland and coastal Tamil Nadu zones, with verified steel section gauges and robust anchoring.",
  },
  {
    title: "Tensile & Specialized Roofing",
    icon: <Sparkles className="w-6 h-6 text-orange-500" />,
    desc: "High-grade PVDF architectural membranes, PUF insulated sandwich panels, Mangalore tiles, UPVC sheets, and steel pergolas.",
  },
  {
    title: "150+ Structures Engineered",
    icon: <Clock className="w-6 h-6 text-orange-500" />,
    desc: "Over 150+ structures engineered and designed across Tamil Nadu, from tensile canopies to commercial warehouses.",
  },
  {
    title: "Blueprint-Governed Fabrication",
    icon: <ThumbsUp className="w-6 h-6 text-orange-500" />,
    desc: "Steel cutting, weld specifications, and anti-corrosive primer coating strictly checked against our structural engineering drawings.",
  },
  {
    title: "Single-Point Accountability",
    icon: <MessageSquare className="w-6 h-6 text-orange-500" />,
    desc: "From initial load calculations to on-site assembly, you work directly with our engineering team with no middleman confusion.",
  },
];

export const services: ServiceCard[] = [
  {
    icon: <Layers className="w-8 h-8 text-orange-500" />,
    title: "Tensile Roofing & Canopies",
    description: "Custom-engineered PVDF architectural tensile fabric structures for carports, commercial entrance canopies, rooftop sit-outs, and walkways.",
  },
  {
    icon: <FileText className="w-8 h-8 text-orange-500" />,
    title: "Steel Buildings & Warehouses",
    description: "Pre-Engineered Buildings (PEB), industrial sheds, logistics warehouses, and heavy steel canopy frameworks designed to IS 800 standards.",
  },
  {
    icon: <Compass className="w-8 h-8 text-orange-500" />,
    title: "All-Weather Roofing Systems",
    description: "Engineered installation of PUF insulated sandwich panels, UPVC heat-resistant sheets, Mangalore tiles, and Galvalume GI profiles.",
  },
  {
    icon: <Home className="w-8 h-8 text-orange-500" />,
    title: "Pergolas & Terracotta Structures",
    description: "Architectural steel and terracotta pergolas, skylights, and weather-protected patio living spaces engineered for residential villas.",
  },
  {
    icon: <Paintbrush className="w-8 h-8 text-orange-500" />,
    title: "Fabrication & Field Erection",
    description: "Structural steel cutting, qualified welding inspections, and on-site crane-assisted assembly strictly matching engineering drawings.",
  },
  {
    icon: <ArrowUpRight className="w-8 h-8 text-orange-500" />,
    title: "Structural Assessment & Maintenance",
    description: "Site inspections, membrane re-tensioning, panel replacement, rainwater drainage correction, and protective recoating.",
  },
];

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "Site Assessment & Structural Calculation",
    description: "We evaluate your plot dimensions, span requirements, and local wind zones (IS 875) to engineer precise 2D & 3D structural drawings.",
  },
  {
    step: "02",
    title: "Blueprint-Controlled Fabrication",
    description: "Steel columns, rafters, purlins, and tensile hardware are fabricated and prime-coated under strict engineering drawing checks.",
  },
  {
    step: "03",
    title: "On-Site Erection & Membrane Tensioning",
    description: "Columns are anchored securely with calculated baseplates, structural steel is erected, and roofing panels or tensile membranes are tensioned.",
  },
  {
    step: "04",
    title: "Inspection & Handover",
    description: "Final alignment audit, rainwater drainage verification, fastener inspection, and project handover with maintenance guidance.",
  },
];

// Archived Canopy Projects (empty while all projects are active)
export const archivedCanopyItems: ShowcaseItem[] = [];

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "tensile-carport-canopy",
    title: "Cantilever Tensile Carport Canopy",
    category: "Structural Design & Engineering",
    tag: "Tensile",
    image: "/images/tensile-canopy-hero.jpg",
    dimensions: "Single Car Parking Cantilever",
    description: "Structural engineering design and form-finding for a curved cantilever tensile fabric canopy structure, featuring single-side tubular columns, high-tensile connection fittings, and architectural PVDF membrane.",
    specs: [
      { label: "Engineering Scope", value: "Structural Form-Finding, Wind Analysis & Connection Design" },
      { label: "Type", value: "Curved Cantilever Tensile Canopy Design" },
      { label: "Membrane", value: "UV-resistant, waterproof PVDF architectural fabric" },
      { label: "Framework", value: "Circular hollow section (CHS) steel with dual-coat anti-corrosive finish" },
      { label: "Key Features", value: "Clear vehicular driveway clearance, high monsoon drainage curvature" },
    ],
    featured: true,
  },
  {
    id: "commercial-parking-canopy",
    title: "Commercial Vehicle Parking Canopies (Car: 50m x 7m | Bike: 25m x 7m)",
    category: "Structural Design & Engineering",
    tag: "Commercial",
    image: "/images/parking-tensile-overview.jpg",
    gallery: [
      "/images/parking-tensile-overview.jpg",
      "/images/parking-tensile-car.jpg",
      "/images/parking-gi-overview.jpg",
      "/images/parking-gi-bike.jpg",
    ],
    dimensions: "Car: 50m x 7m (350 m²) | Bike: 25m x 7m (175 m²)",
    description: "Complete structural engineering design, wind-load calculation, and 3D architectural visualization for commercial car (50m x 7m, ~20 cars) and two-wheeler (25m x 7m, ~50 bikes) parking bays, engineered in both architectural Tensile Fabric Membrane and Pre-coated GI Profile Sheet options.",
    specs: [
      { label: "Engineering Scope", value: "Structural Engineering Design, IS 875 Load Analysis & GA Drawings" },
      { label: "Car Parking Footprint", value: "50.0m x 7.0m (350 m² / ~3,767 sq.ft) — Capacity ~18-20 Cars" },
      { label: "Bike Parking Footprint", value: "25.0m x 7.0m (175 m² / ~1,883 sq.ft) — Capacity ~45-50 Two-Wheelers" },
      { label: "Structural Framework", value: "Central ladder-truss tubular steel columns with dual-curved cantilevered arch wings" },
      { label: "Roofing Option 1 (Tensile)", value: "UV-stabilized architectural PVDF membrane (self-cleaning, natural diffuse daylight)" },
      { label: "Roofing Option 2 (GI)", value: "Pre-coated Galvalume / GI profile roofing sheets in industrial blue (high durability & weatherproofing)" },
      { label: "Foundation & Safety", value: "Heavy-duty baseplate anchor system with isolated RCC pedestal footings for wind-moment resistance" },
    ],
    featured: true,
  },
  {
    id: "catenary-car-parking",
    title: "Catenary Tensile Parking Canopy",
    category: "Structural Design & Engineering",
    tag: "Commercial",
    image: "/images/catenary-car-parking-front.jpg",
    gallery: [
      "/images/catenary-car-parking-front.jpg",
      "/images/catenary-car-parking-aerial.jpg",
      "/images/catenary-car-parking-perspective.jpg",
      "/images/catenary-car-parking-side.jpg",
    ],
    dimensions: "12.0m x 6.0m (72 m² / ~775 sq.ft)",
    description: "Structural design and anticlastic membrane modeling for an elegant catenary-curve tensile canopy covering a 4-car parking bay. The free-form profile is supported by sculptural tree-form steel columns with decorative perforated lattice detailing.",
    specs: [
      { label: "Engineering Scope", value: "Tensile Form-Finding, Pre-Stress Modeling & Steel Detailing" },
      { label: "Span / Footprint", value: "12.0m x 6.0m (72 m² coverage) — 4-Car Capacity" },
      { label: "Roof Profile", value: "Catenary saddle-curve tensile membrane with anticlastic double curvature" },
      { label: "Structural Columns", value: "Sculptural tree-form tubular steel with perforated lattice cladding" },
      { label: "Membrane Material", value: "Architectural PVDF-coated tensile fabric (UV-stabilized, self-cleaning)" },
      { label: "Design Language", value: "Modern, elegant free-form geometry with organic landscape integration" },
      { label: "Foundation", value: "Isolated RCC pad footings with moment-resistant baseplate anchors" },
    ],
    featured: true,
  },
  {
    id: "tensile-canopy",
    title: "Coffee Shop Tensile Canopy",
    category: "Structural Design & Engineering",
    tag: "Commercial",
    image: "/images/tensile-canopy-1.jpg",
    gallery: [
      "/images/tensile-canopy-1.jpg",
      "/images/tensile-canopy-2.jpg",
      "/images/tensile-canopy-3.jpg",
      "/images/tensile-canopy-4.jpg",
    ],
    dimensions: "10.0m x 5.0m (50 m² / ~538 sq.ft)",
    description: "Custom structural engineering design for a 10m x 5m cantilevered tensile fabric canopy designed for an outdoor rooftop coffee shop and alfresco seating area, integrated with a modular shipping-container café kiosk.",
    specs: [
      { label: "Engineering Scope", value: "Structural Frame Calculations, Cable Tensioning Design & 3D Modeling" },
      { label: "Span / Footprint", value: "10.0m x 5.0m (50 m² coverage)" },
      { label: "Structural Framing", value: "Heavy-gauge tubular steel columns with cantilevered tension struts" },
      { label: "Roofing Membrane", value: "Architectural PVDF tensile fabric (waterproof, UV & heat resistant)" },
      { label: "Application", value: "Outdoor Coffee Shop, Rooftop Café & Alfresco Dining" },
      { label: "Key Engineering", value: "Tie-back cable tensioners, wind load deflection & integrated rainwater runoff" },
    ],
    featured: true,
  },
  {
    id: "residential-stilt-canopy",
    title: "Residential Stilt Parking Canopy",
    category: "Structural Design & Engineering",
    tag: "Residential",
    image: "/images/residential-stilt-canopy-front.jpg",
    gallery: [
      "/images/residential-stilt-canopy-front.jpg",
      "/images/residential-stilt-canopy-driveway.jpg",
      "/images/residential-stilt-canopy-angle.jpg",
      "/images/residential-stilt-canopy-aerial.jpg",
    ],
    dimensions: "Modular Cantilever Driveway Span",
    description: "Structural engineering design for an architectural cantilevered tensile membrane canopy engineered for residential apartment stilt-floor driveways and parking bays, designed with seamless wall-anchored steel cantilever trusses and high-durability white PVDF fabric.",
    specs: [
      { label: "Engineering Scope", value: "Structural Cantilever Calculation, Connection Detailing & Wind Deflection" },
      { label: "Canopy Type", value: "Cantilevered Arch Tensile Membrane Canopy Design" },
      { label: "Application", value: "Apartment Stilt Floor & Driveway Vehicle Parking" },
      { label: "Membrane Material", value: "Architectural PVDF Tensile Fabric (UV-proof, Heat Deflective & Water Repellent)" },
      { label: "Frame & Structure", value: "Precision-curved tubular steel cantilever rafters anchored to RCC stilt columns" },
      { label: "Clearance Design", value: "Post-free outer edge ensuring zero driveway obstruction for smooth turning radii" },
      { label: "Drainage & Safety", value: "Pre-sloped profile for directed storm runoff & engineered wind load dissipation" },
    ],
    featured: true,
  },
  {
    id: "3car-flat-carport",
    title: "3-Car Flat Roof Carport",
    category: "Structural Design & Engineering",
    tag: "Residential",
    image: "/images/carport-3car-front.jpg",
    gallery: [
      "/images/carport-3car-front.jpg",
      "/images/carport-3car-angle.jpg",
      "/images/carport-3car-side.jpg",
      "/images/carport-3car-aerial.jpg",
    ],
    dimensions: "32' x 21' (672 sq.ft / ~62.4 m²)",
    description: "Structural steel design and architectural detailing for a premium 3-car residential parking canopy with a flat cantilever roof profile, ornamental geometric lattice brackets, and minimalist steel framework.",
    specs: [
      { label: "Engineering Scope", value: "Steel Framework Engineering, Cantilever Moment Analysis & Detail Drawings" },
      { label: "Plot Footprint", value: "32.0ft x 21.0ft (672 sq.ft / ~62.4 m²) — 3-Car Capacity" },
      { label: "Roof Profile", value: "Flat cantilever roof with concealed drain channel" },
      { label: "Structural Columns", value: "Square hollow section (SHS) steel columns with decorative gold geometric lattice corbel brackets" },
      { label: "Roofing Material", value: "Pre-coated metal sheet / ACP panel in matte white finish" },
      { label: "Flooring Shown", value: "Grass-joint interlocking paver blocks (client-supplied)" },
      { label: "Design Style", value: "Contemporary minimalist — suits modern villas & bungalows" },
    ],
    featured: true,
  },
  {
    id: "enscape-walkthrough-video",
    title: "Enscape 3D Walkthrough Video",
    category: "Structural Visualization & 3D Design",
    tag: "Residential",
    image: "/images/enscape-video-thumb.jpg",
    video: "/videos/enscape-walkthrough-web.mp4",
    gallery: ["/images/enscape-video-thumb.jpg"],
    dimensions: "Full HD Cinematic Walkthrough (01:53)",
    description: "3D architectural and structural design walkthrough exploring residential apartment stilt-floor canopy geometry, cantilevered parking bays, lighting conditions, and vehicular circulation in real-time.",
    specs: [
      { label: "Engineering Scope", value: "Pre-Construction 3D Structural Walkthrough & Clearance Review" },
      { label: "Rendering Engine", value: "Enscape Real-Time Architectural Visualizer" },
      { label: "Walkthrough Scope", value: "Stilt-floor canopy, driveway navigation, lighting & parked vehicles" },
      { label: "Runtime Duration", value: "1 Minute 53 Seconds (Smooth Cinema FPS)" },
      { label: "Engineering Scope Details", value: "Driveway clearance, cantilever roof behavior & aesthetic coordination" },
    ],
    featured: true,
  },
];

export const faqs: FAQItem[] = [
  {
    category: "Roofing Solutions",
    question: "What types of roofing and steel structures do you engineer and execute?",
    answer: "We engineer and execute all major roofing systems: architectural PVDF tensile membrane canopies, Pre-Engineered Buildings (PEB), industrial steel sheds, PUF insulated sandwich panels, UPVC heat-resistant sheets, traditional Mangalore tiles, and residential steel pergolas.",
  },
  {
    category: "Engineering to Execution",
    question: "How is CINORS different from a local fabrication contractor?",
    answer: "Most local fabricators build using thumb-rules without wind load analysis or structural connection calculations. At CINORS, every project is planned and calculated by qualified structural engineers to Indian Standards (IS 875 & IS 800) before fabrication begins, engineered for structural safety, weather resistance, and proper water drainage.",
  },
  {
    category: "Steel Buildings & Warehouses",
    question: "Do you design and execute commercial and industrial steel structures?",
    answer: "Yes, we handle structural design, fabrication coordination, and field erection for Pre-Engineered Buildings (PEB), factory sheds, industrial storage warehouses, and large-span commercial vehicle parking canopies.",
  },
  {
    category: "Experience & Track Record",
    question: "What is CINORS' track record?",
    answer: "Our engineering team has calculated and produced structural designs for over 150+ structures across Tamil Nadu. We are now leveraging this engineering expertise to offer end-to-end execution so projects are built exactly as calculated.",
  },
  {
    category: "Coverage",
    question: "Which areas in Tamil Nadu do you cover?",
    answer: "We undertake engineering design and project execution across Tamil Nadu, with a strong focus on key regions including Chennai, Coimbatore, Madurai, Trichy, Salem, and surrounding districts.",
  },
  {
    category: "Maintenance & Assessment",
    question: "Do you inspect and maintain existing roofs or canopies?",
    answer: "Yes, we provide structural health inspections, tensile membrane re-tensioning, rainwater gutter redesign, damaged panel replacement, and anti-corrosion recoating to restore structural integrity.",
  },
];

export const initialReviews: Review[] = [
  {
    name: "Muruganandam S.",
    location: "Coimbatore",
    rating: 5,
    comment: "The structural drawings and steel calculation for our warehouse shed were spot-on. Every column base and truss connection was thoroughly detailed to IS standards, making site fabrication completely hassle-free.",
    date: "March 2026",
  },
  {
    name: "Selvi R.",
    location: "Madurai",
    rating: 5,
    comment: "We needed a modern curved tensile canopy for our commercial parking. CINORS calculated the wind loads and provided an exceptional design that withstands heavy monsoons beautifully.",
    date: "January 2026",
  },
  {
    name: "Dr. K. Vigneshwaran",
    location: "Trichy",
    rating: 5,
    comment: "Their engineering approach made all the difference for our residential terrace pergola and roof. Proper drainage slopes and robust steel detailing without unnecessary bulk.",
    date: "February 2026",
  },
];
