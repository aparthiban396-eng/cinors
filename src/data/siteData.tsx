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
  phone: "8248768635",
  formattedPhone: "+91 82487 68635",
  email: "contact@cinors.in",
  office: "Tamil Nadu, Serving All Districts",
  getWhatsAppUrl: (msg?: string) => {
    const text = msg || "Hi CINORS, I would like to get a free consultation and quote for my roofing / steel structure project.";
    return `https://wa.me/918248768635?text=${encodeURIComponent(text)}`;
  },
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "Why Us", href: "/why-us/" },
  { label: "Process", href: "/process/" },
  { label: "Showcase", href: "/showcase/" },
  { label: "Get Quote", href: "/get-quote/" },
  { label: "Reviews", href: "/reviews/" },
  { label: "FAQ", href: "/faq/" },
];

export const trustCards: TrustCard[] = [
  {
    title: "End-to-End Turnkey Execution",
    icon: <Ruler className="w-6 h-6 text-orange-500" />,
    desc: "Direct undertaking from initial engineering design and factory fabrication to on-site crane erection and lifelong maintenance.",
  },
  {
    title: "Cyclone & Wind Durability",
    icon: <ShieldCheck className="w-6 h-6 text-orange-500" />,
    desc: "Engineered with certified high-tensile steel and heavy-gauge framing to withstand high wind zones and severe monsoon weather.",
  },
  {
    title: "All Types of Roofing",
    icon: <Sparkles className="w-6 h-6 text-orange-500" />,
    desc: "Tensile membranes, Mangalore tiles, PUF insulated panels, UPVC sheets, GI profiles, shingles, and terracotta pergolas.",
  },
  {
    title: "150+ Structures Delivered",
    icon: <Clock className="w-6 h-6 text-orange-500" />,
    desc: "Proven track record with over 150+ strong, durable residential, commercial, and industrial structures built across Tamil Nadu.",
  },
  {
    title: "In-House Precision Fabrication",
    icon: <ThumbsUp className="w-6 h-6 text-orange-500" />,
    desc: "Factory-controlled steel cutting, certified high-strength welding, and anti-corrosive primer coating for zero on-site defects.",
  },
  {
    title: "Direct Maintenance & Repair",
    icon: <MessageSquare className="w-6 h-6 text-orange-500" />,
    desc: "Prompt after-sales structural inspections, membrane re-tensioning, panel replacements, and leak-proof repair support.",
  },
];

export const services: ServiceCard[] = [
  {
    icon: <Layers className="w-8 h-8 text-orange-500" />,
    title: "Tensile Roofing & Canopies",
    description: "Custom-engineered PVDF architectural tensile fabric structures for carports, rooftop cafes, stadiums, entrance canopies, and walkways.",
  },
  {
    icon: <FileText className="w-8 h-8 text-orange-500" />,
    title: "Steel Buildings & Warehouses",
    description: "Pre-Engineered Buildings (PEB), industrial warehouses, factory sheds, and heavy commercial vehicle parking canopy frameworks.",
  },
  {
    icon: <Compass className="w-8 h-8 text-orange-500" />,
    title: "All-Weather Roofing Systems",
    description: "Complete installation of Mangalore tile, PUF insulated sandwich panels, UPVC sheets, Galvalume GI profiles, and premium shingles.",
  },
  {
    icon: <Home className="w-8 h-8 text-orange-500" />,
    title: "Pergolas & Terracotta Structures",
    description: "Bespoke steel and wood-finish pergolas, terracotta tile pergolas, skylights, and weather-protected patio living spaces.",
  },
  {
    icon: <Paintbrush className="w-8 h-8 text-orange-500" />,
    title: "Fabrication & Field Erection",
    description: "Precision in-house steel cutting, certified welding, sandblasting, and crane-assisted on-site structural assembly by trained riggers.",
  },
  {
    icon: <ArrowUpRight className="w-8 h-8 text-orange-500" />,
    title: "Maintenance, Repair & Retrofitting",
    description: "Periodic structural health inspections, leak rectification, membrane re-tensioning, panel replacement, and anti-rust refurbishment.",
  },
];

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "Site Survey & Engineering Design",
    description: "We evaluate your site span, wind load requirements, and functional needs to engineer certified 2D and 3D structural layouts.",
  },
  {
    step: "02",
    title: "In-House Precision Fabrication",
    description: "Steel trusses, rafters, purlins, and connections are cut, welded, and anti-corrosion coated under strict factory quality control.",
  },
  {
    step: "03",
    title: "Crane Erection & Roofing Installation",
    description: "Our certified erection crew safely anchors columns, lifts structural frames, and fastens your chosen roofing panels or membrane.",
  },
  {
    step: "04",
    title: "Weatherproof Handover & Maintenance",
    description: "Thorough structural joint audit, water-runoff verification, warranty certification, and scheduled maintenance support.",
  },
];

// Archived Canopy Projects (empty while all projects are active)
export const archivedCanopyItems: ShowcaseItem[] = [];

export const showcaseItems: ShowcaseItem[] = [
  {
    id: "modern-villa",
    title: "Modern Minimalist Villa",
    category: "3D Elevation & Planning",
    tag: "Residential",
    image: "/images/dream-home.png",
    dimensions: "35ft x 50ft Plot",
    description: "Contemporary G+1 independent residential elevation featuring natural stone textures, expansive glass apertures, and vastu-compliant spatial zoning.",
    specs: [
      { label: "Type", value: "G+1 Luxury Residential Villa" },
      { label: "Key Features", value: "Cross-ventilation, open-concept living, private terrace garden" },
    ],
    featured: true,
  },
  {
    id: "contemporary-home",
    title: "Contemporary Double-Story Home",
    category: "Residential Architecture",
    tag: "Residential",
    image: "/images/modern-villa.png",
    dimensions: "30ft x 40ft Plot",
    description: "Smart urban duplex engineered to maximize space and natural ventilation on standard residential plots across Tamil Nadu.",
    specs: [
      { label: "Type", value: "Urban Duplex Residence" },
      { label: "Key Features", value: "Efficient structural grid, optimized column sizing, cost-controlled layout" },
    ],
  },
  {
    id: "g1-residential-elevation",
    title: "Contemporary G+1 Residential Elevation",
    category: "Residential Architecture & 3D Elevation",
    tag: "Residential",
    image: "/images/residential-g1-front.jpg",
    gallery: [
      "/images/residential-g1-front.jpg",
      "/images/residential-g1-perspective.jpg",
      "/images/g1-residence-floorplan.jpg",
    ],
    dimensions: "8.0m x 17.0m (195 m² / ~2,100 sq.ft Total Built-Up)",
    description: "A striking G+1 independent residential building designed on a compact 8m x 17m plot, featuring a bold mix of geometric facade elements — vertical wooden-finish cladding, sculpted red and grey accent panels, decorative jali screens, and contrasting warm-neutral tones. The design maximizes street presence with staggered massing, a covered car porch with wooden-finish gates, and a functional open terrace on the first floor ideal for relaxation or future vertical expansion.",
    specs: [
      { label: "Plot Footprint", value: "8.0m x 17.0m (136 m²)" },
      { label: "Building Type", value: "G+1 Independent Residential Dwelling" },
      { label: "Total Built-Up Area", value: "195 m² / ~2,100 sq.ft (Ground + First Floor)" },
      { label: "Floors", value: "Ground Floor + First Floor with open terrace & staircase headroom" },
      { label: "Elevation Style", value: "Contemporary with geometric accent panels, vertical cladding & jali screens" },
      { label: "Key Features", value: "Covered car parking, decorative brick-finish gate pillars, cross-ventilated rooms, first-floor balcony & open terrace" },
      { label: "Facade Materials", value: "Exterior plastered walls, wooden-texture ACP cladding, perforated terracotta jali, natural stone dado at base" },
    ],
    featured: true,
  },
  {
    id: "tensile-canopy",
    title: "Coffee Shop Tensile Canopy",
    category: "Commercial Architecture & Tensile Structures",
    tag: "Commercial",
    image: "/images/tensile-canopy-1.jpg",
    gallery: [
      "/images/tensile-canopy-1.jpg",
      "/images/tensile-canopy-2.jpg",
      "/images/tensile-canopy-3.jpg",
      "/images/tensile-canopy-4.jpg",
    ],
    dimensions: "10.0m x 5.0m (50 m² / ~538 sq.ft)",
    description: "Custom-engineered 10m x 5m cantilevered tensile fabric canopy designed for an outdoor rooftop coffee shop and alfresco seating area, integrated with a modular shipping-container café kiosk.",
    specs: [
      { label: "Span / Footprint", value: "10.0m x 5.0m (50 m² coverage)" },
      { label: "Structural Framing", value: "Heavy-gauge tubular steel columns with cantilevered tension struts" },
      { label: "Roofing Membrane", value: "Architectural PVDF tensile fabric (waterproof, UV & heat resistant)" },
      { label: "Application", value: "Outdoor Coffee Shop, Rooftop Café & Alfresco Dining" },
      { label: "Key Engineering", value: "Tie-back cable tensioners, wind load deflection & integrated rainwater runoff" },
    ],
    featured: true,
  },
  {
    id: "commercial-parking-canopy",
    title: "Commercial Vehicle Parking Canopies (Car: 50m x 7m | Bike: 25m x 7m)",
    category: "Industrial & Commercial Parking Structures",
    tag: "Commercial",
    image: "/images/parking-tensile-overview.jpg",
    gallery: [
      "/images/parking-tensile-overview.jpg",
      "/images/parking-tensile-car.jpg",
      "/images/parking-gi-overview.jpg",
      "/images/parking-gi-bike.jpg",
    ],
    dimensions: "Car: 50m x 7m (350 m²) | Bike: 25m x 7m (175 m²)",
    description: "Complete structural design and 3D architectural visualization for commercial car (50m x 7m, ~20 cars) and two-wheeler (25m x 7m, ~50 bikes) parking bays, engineered in both architectural Tensile Fabric Membrane and Pre-coated GI Profile Sheet options.",
    specs: [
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
    id: "residential-stilt-canopy",
    title: "Residential Stilt Parking Canopy",
    category: "Tensile Architecture & Parking Canopies",
    tag: "Residential",
    image: "/images/residential-stilt-canopy-front.jpg",
    gallery: [
      "/images/residential-stilt-canopy-front.jpg",
      "/images/residential-stilt-canopy-driveway.jpg",
      "/images/residential-stilt-canopy-angle.jpg",
      "/images/residential-stilt-canopy-aerial.jpg",
    ],
    dimensions: "Modular Cantilever Driveway Span",
    description: "Architectural cantilevered tensile membrane canopy engineered for residential apartment stilt-floor driveways and parking bays. Designed with seamless wall-anchored steel cantilever trusses and high-durability white PVDF fabric, it provides comprehensive sun and rain protection for vehicles while preserving clear driveway circulation without obstructing ground posts.",
    specs: [
      { label: "Canopy Type", value: "Cantilevered Arch Tensile Membrane Canopy" },
      { label: "Application", value: "Apartment Stilt Floor & Driveway Vehicle Parking" },
      { label: "Membrane Material", value: "Architectural PVDF Tensile Fabric (UV-proof, Heat Deflective & Water Repellent)" },
      { label: "Frame & Structure", value: "Precision-curved tubular steel cantilever rafters anchored to RCC stilt columns" },
      { label: "Clearance Design", value: "Post-free outer edge ensuring zero driveway obstruction for smooth turning radii" },
      { label: "Drainage & Safety", value: "Pre-sloped profile for directed storm runoff & engineered wind load dissipation" },
    ],
    featured: true,
  },
  {
    id: "enscape-walkthrough-video",
    title: "Enscape 3D Walkthrough Video",
    category: "3D Animation & Virtual Walkthrough",
    tag: "Residential",
    image: "/images/enscape-video-thumb.jpg",
    video: "/videos/enscape-walkthrough-web.mp4",
    gallery: ["/images/enscape-video-thumb.jpg"],
    dimensions: "Full HD Cinematic Walkthrough (01:53)",
    description: "Photorealistic Enscape 3D cinematic walkthrough exploring the residential apartment stilt-floor canopy architecture, cantilevered parking bays, lighting conditions, and vehicular circulation in real-time.",
    specs: [
      { label: "Rendering Engine", value: "Enscape Real-Time Architectural Visualizer" },
      { label: "Walkthrough Scope", value: "Stilt-floor canopy, driveway navigation, lighting & parked vehicles" },
      { label: "Runtime Duration", value: "1 Minute 53 Seconds (Smooth Cinema FPS)" },
      { label: "Project Focus", value: "Pre-construction client spatial walkthrough & structural review" },
      { label: "Engineering Scope", value: "Driveway clearance, cantilever roof behavior & aesthetic coordination" },
    ],
    featured: true,
  },
  {
    id: "catenary-car-parking",
    title: "Catenary Tensile Parking Canopy",
    category: "Modern Tensile Parking Structures",
    tag: "Commercial",
    image: "/images/catenary-car-parking-front.jpg",
    gallery: [
      "/images/catenary-car-parking-front.jpg",
      "/images/catenary-car-parking-aerial.jpg",
      "/images/catenary-car-parking-perspective.jpg",
      "/images/catenary-car-parking-side.jpg",
    ],
    dimensions: "12.0m x 6.0m (72 m² / ~775 sq.ft)",
    description: "An elegant catenary-curve tensile membrane canopy designed for a premium 4-car parking bay. The modern free-form profile is supported by sculptural tree-form steel columns with decorative perforated lattice detailing, creating a striking architectural statement that blends seamlessly into landscaped surroundings.",
    specs: [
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
    id: "3car-flat-carport",
    title: "3-Car Flat Roof Carport",
    category: "Residential Parking Canopy",
    tag: "Residential",
    image: "/images/carport-3car-front.jpg",
    gallery: [
      "/images/carport-3car-front.jpg",
      "/images/carport-3car-angle.jpg",
      "/images/carport-3car-side.jpg",
      "/images/carport-3car-aerial.jpg",
    ],
    dimensions: "32' x 21' (672 sq.ft / ~62.4 m²)",
    description: "A premium 3-car residential parking canopy with a sleek flat roof profile, ornamental gold geometric lattice brackets, and a minimalist steel frame — designed to complement modern villa and bungalow facades.",
    specs: [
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
    id: "interior-design",
    title: "Luxury Lounge Interior Concept",
    category: "Interior Design",
    tag: "Interior",
    image: "/images/interior-design.png",
    dimensions: "650 sq.ft Living Space",
    description: "Bespoke modern living and dining space concept combining indirect warm LED lighting, acoustic wall paneling, and minimalist wooden finishes.",
    specs: [
      { label: "Type", value: "Living & Dining Interior" },
      { label: "Key Features", value: "Concealed cabinetry, modular spatial division, ambient cove lighting" },
    ],
    featured: true,
  },
];

export const faqs: FAQItem[] = [
  {
    category: "Roofing Solutions",
    question: "What types of roofing do you design, fabricate, and erect?",
    answer: "We offer all major roofing types: architectural tensile membrane canopies, traditional Mangalore tiles, Galvalume GI profile sheets, PUF insulated sandwich panels, UPVC heat-resistant sheets, bespoke steel pergolas, terracotta tile pergolas, and asphalt shingles.",
  },
  {
    category: "Turnkey Execution",
    question: "Do you undertake the whole project directly from design to erection?",
    answer: "Yes! CINORS directly handles the entire project lifecycle in-house: structural load calculation & 3D modeling, precision factory fabrication, crane-assisted on-site erection, and ongoing maintenance and repair — giving you single-point accountability.",
  },
  {
    category: "Steel Buildings & Warehouses",
    question: "Do you construct commercial and industrial steel warehouses?",
    answer: "Yes, we design, fabricate, and erect Pre-Engineered Buildings (PEB), factory sheds, industrial logistics warehouses, and large-span commercial vehicle parking canopies across residential, commercial, and industrial sectors.",
  },
  {
    category: "Experience & Track Record",
    question: "How many structures has CINORS completed?",
    answer: "We have successfully completed over 150+ strong and durable structures across Tamil Nadu, including complex tensile roofing, commercial vehicle parking canopies, residential rooftop structures, and heavy industrial sheds.",
  },
  {
    category: "Coverage",
    question: "Do you execute projects across all districts in Tamil Nadu?",
    answer: "Yes! CINORS provides complete fabrication delivery and on-site erection teams across all 38 districts of Tamil Nadu including Chennai, Coimbatore, Trichy, Madurai, Salem, Tirunelveli, and surrounding industrial hubs.",
  },
  {
    category: "Maintenance & Repair",
    question: "Do you provide repair and maintenance for existing roofs?",
    answer: "Yes, our dedicated maintenance crew handles tensile membrane re-tensioning, replacement of damaged roofing panels, gutter leak waterproofing, structural anti-rust recoating, and structural retrofitting.",
  },
];

export const initialReviews: Review[] = [
  {
    name: "Muruganandam S.",
    location: "Coimbatore",
    rating: 5,
    comment: "CINORS executed our 8,500 sq.ft industrial warehouse shed with PUF insulated roofing. The whole project from design, column fabrication, to crane erection was handled directly by their team with zero delays. Excellent structural quality!",
    date: "March 2024",
  },
  {
    name: "Selvi R.",
    location: "Madurai",
    rating: 5,
    comment: "We needed a modern tensile parking canopy for our commercial complex. CINORS delivered an incredible curved tensile structure that withstands heavy rains and looks world-class. Truly reliable turnkey contractors.",
    date: "January 2024",
  },
  {
    name: "Dr. K. Vigneshwaran",
    location: "Trichy",
    rating: 5,
    comment: "They designed and installed a custom terracotta pergola and heat-resistant UPVC roof for our villa's terrace. The finish is stunning and the team took full responsibility from steel fabrication to final leak-proof sealing.",
    date: "February 2024",
  },
];
