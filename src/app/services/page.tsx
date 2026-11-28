"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Layers,
  FileText,
  Compass,
  Home,
  Paintbrush,
  ArrowUpRight,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsultationModal from "@/components/ConsultationModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EstimateFormSection from "@/components/EstimateFormSection";
import { siteConfig } from "@/data/siteData";

export default function ServicesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const detailedServices = [
    {
      id: "tensile",
      icon: <Layers className="w-10 h-10 text-orange-500" />,
      title: "Architectural Tensile Roofing & Canopies",
      badge: "PVDF All-Weather Membrane",
      subtitle: "Iconic, lightweight shelter for carports, rooftop cafes, stadiums & commercial entrances",
      description: "Custom-engineered architectural tensile fabric structures designed to span large open areas without cumbersome internal columns. Using European PVDF membranes and high-tensile steel frames, our tensile roofs deflect UV heat, withstand extreme wind gusts, and provide 100% waterproof protection.",
      deliverables: [
        "3D membrane form-finding & non-linear wind-load structural analysis",
        "Tubular steel mast, boom & cantilever truss engineering",
        "High-tensile stainless steel tie-back cables & tension rigging hardware",
        "Self-cleaning PVDF membrane (waterproof, UV-resistant, flame-retardant)",
        "Perimeter water runoff gutters & rainwater deflection management",
        "Complete crane-assisted installation & post-monsoon re-tensioning checks",
      ],
      idealFor: "Commercial car parking bays, apartment stilt driveways, rooftop cafes, entrance porticos, stadium seating, and walkways.",
    },
    {
      id: "warehouses",
      icon: <FileText className="w-10 h-10 text-orange-500" />,
      title: "Steel Buildings, Warehouses & Factory Sheds",
      badge: "Heavy PEB Engineering",
      subtitle: "Pre-Engineered Buildings built for maximum clear spans and heavy industrial use",
      description: "Turnkey design, fabrication, and erection of industrial steel warehouses, manufacturing plants, logistics hubs, and commercial storage sheds. We engineer clear spans up to 40+ meters with integrated gantry crane provisions, mezzanine floors, and optimized ventilation.",
      deliverables: [
        "Primary steel portal frame & tapered built-up column engineering (IS 800 standards)",
        "Cold-formed Z & C secondary purlin grids with sag-rod bracings",
        "Heavy baseplate connection detailing with high-strength anchor bolts",
        "Galvalume / Pre-coated profile wall cladding & roof sheet installation",
        "Ridge ventilators, turbo vents & polycarbonate daylight strip panels",
        "Crane beam runway design & structural stability certification",
      ],
      idealFor: "Logistics parks, manufacturing factories, rice mills, cold storages, workshops, and commercial showrooms.",
    },
    {
      id: "all-weather",
      icon: <Home className="w-10 h-10 text-orange-500" />,
      title: "All-Weather Roofing Systems (PUF, UPVC, Tile, Shingles & GI)",
      badge: "Residential, Commercial & Industrial",
      subtitle: "Thermal insulation, classic aesthetics, and heavy monsoon weatherproofing",
      description: "From heat-insulated factory roofs to heritage villa rooftops, we supply and install all major roofing finishes. Choose PUF sandwich panels for 8-10°C interior heat reduction, UPVC for chemical/corrosion resistance, classic Mangalore tiles for traditional charm, or architectural asphalt shingles.",
      deliverables: [
        "PUF / Rockwool insulated sandwich panels (30mm - 100mm core) for thermal comfort",
        "Multi-layer UPVC anti-corrosive roofing sheets for chemical & coastal zones",
        "Traditional Mangalore clay tiles with structural sub-framing and waterproofing",
        "High-grade architectural asphalt shingles with underlayment membranes",
        "Galvalume colour-coated GI profile sheets (0.45mm - 0.60mm thickness)",
        "Flashing, barge boards, valley gutters, and leak-proof self-drilling fastener caps",
      ],
      idealFor: "Industrial facilities, residential bungalows, farmhouses, terrace sit-outs, and commercial resorts.",
    },
    {
      id: "pergolas",
      icon: <ArrowUpRight className="w-10 h-10 text-orange-500" />,
      title: "Pergolas, Terracotta Structures & Patio Living Covers",
      badge: "Bespoke Architectural Style",
      subtitle: "Elevate outdoor sit-outs, terrace gardens, and courtyards",
      description: "Transform open terraces, balconies, and garden lawns into shaded luxury living spaces. We fabricate contemporary hollow steel section pergolas with wood-grain powder coating, traditional terracotta clay tile pergolas, glass/polycarbonate canopies, and weather-tight patio roofs.",
      deliverables: [
        "Custom steel SHS/RHS box section pergola framework with concealed joints",
        "Traditional interlocking terracotta ceiling tiles with leak-proof flashing",
        "UV-coated multiwall or solid polycarbonate skylight sheet integration",
        "Wood-finish sublimated aluminium / ACP cladding options",
        "Integrated warm LED strip light channels & fan electrical conduits",
        "Concealed rainwater drainage channels built into pergola rafters",
      ],
      idealFor: "Villa terrace gardens, swimming pool gazebos, restaurant outdoor seating, and bungalow porticos.",
    },
    {
      id: "fabrication",
      icon: <Paintbrush className="w-10 h-10 text-orange-500" />,
      title: "In-House Steel Fabrication & Field Crane Erection",
      badge: "Certified Rigging & Welding",
      subtitle: "Precision factory manufacturing paired with rapid, safe on-site installation",
      description: "We eliminate the headaches of sub-contractor coordination by managing both steel manufacturing and field erection directly. Our fabrication facility uses CNC cutting and certified MIG/ARC welding, while our erection teams deploy mobile cranes and boom lifts for rapid on-site assembly.",
      deliverables: [
        "CNC profile plate cutting and precision hole drilling",
        "Certified structural welding adhering to AWS and Indian Standard benchmarks",
        "Mechanical wire-brushing, sandblasting, and dual-coat epoxy zinc phosphate primer",
        "High-gloss polyurethane (PU) or synthetic enamel finish top-coating",
        "On-site mobile crane hoisting, torque-wrench bolt tightening & column alignment",
        "Comprehensive site safety protocols, harness rigging, and quality audit",
      ],
      idealFor: "Any project requiring certified steel frameworks delivered on tight construction timelines.",
    },
    {
      id: "maintenance",
      icon: <Compass className="w-10 h-10 text-orange-500" />,
      title: "Roof Maintenance, Leak Rectification & Retrofitting",
      badge: "Lifelong Structural Care",
      subtitle: "Keep your structures 100% leak-proof, rust-free, and structurally stable",
      description: "Existing roofing showing signs of rust, water leakage, or sagging? We provide dedicated structural maintenance, re-roofing, tensile fabric re-tensioning, panel replacement, and anti-corrosion recoating to extend structure lifespan by 15-20 years.",
      deliverables: [
        "Comprehensive structural audit to identify rust spots, loose bolts, and weld cracks",
        "Tensile membrane inspection, cable re-tensioning, and specialized fabric cleaning",
        "Gutter re-sloping, replacement of rusted valleys, and elastomeric waterproof sealing",
        "Damaged sheet replacement with modern PUF or UPVC sheets over existing purlins",
        "Anti-rust rust converter application and heavy-duty industrial re-painting",
        "Annual maintenance contracts (AMC) for commercial complexes and factories",
      ],
      idealFor: "Factories, commercial complexes, carports, and residential homes needing urgent or scheduled roof care.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      {/* HERO BANNER */}
      <section className="relative py-16 sm:py-24 bg-gradient-to-b from-navy-50/60 to-white overflow-hidden border-b border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-widest mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            Turnkey Roofing &amp; Steel Construction
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-tight mb-6"
          >
            Roofing, Steel Structures, <br />
            <span className="text-orange-500">Fabrication &amp; Erection</span> Services
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-lg text-navy-900/70 leading-relaxed mb-8 max-w-2xl mx-auto"
          >
            Complete turnkey execution for residential, commercial, and industrial projects across Tamil Nadu. Design, shop fabrication, on-site crane erection, and lifelong maintenance.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 bg-orange-500 text-white rounded-md font-bold text-sm sm:text-base hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/25 flex items-center gap-2 active:scale-95 cursor-pointer"
            >
              Get Free Project Quote <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href={siteConfig.getWhatsAppUrl("Hi CINORS, I want to inquire about your roofing and steel fabrication services.")}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 border border-navy-200 bg-white text-navy-950 rounded-md font-bold text-sm sm:text-base hover:bg-navy-50 transition-all"
            >
              Direct WhatsApp Inquiry
            </a>
          </motion.div>
        </div>
      </section>

      {/* DETAILED SERVICES LIST */}
      <section className="py-16 sm:py-24 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {detailedServices.map((service, idx) => (
            <motion.div
              key={service.id}
              id={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: "-100px" }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden hover:border-orange-500/40 transition-all"
            >
              <div className="grid lg:grid-cols-12 gap-8 p-6 sm:p-10 items-start">
                {/* LEFT INFO */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-black uppercase tracking-wider border border-orange-200">
                      {service.badge}
                    </span>
                    <span className="text-xs text-navy-900/50 font-bold uppercase tracking-wider">
                      Service 0{idx + 1}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-navy-50 rounded-xl shrink-0">
                      {service.icon}
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                        {service.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-orange-500 mt-0.5">
                        {service.subtitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-navy-900/70 leading-relaxed pt-2">
                    {service.description}
                  </p>
                  <div className="pt-2">
                    <span className="text-xs font-bold text-navy-950 block mb-1 uppercase tracking-wider">
                      Recommended Plot Scope:
                    </span>
                    <p className="text-xs text-navy-900/60 font-medium">
                      {service.idealFor}
                    </p>
                  </div>
                  <div className="pt-4 flex items-center gap-4">
                    <a
                      href={siteConfig.getWhatsAppUrl(`Inquiry regarding ${service.title}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 text-white rounded-md font-bold text-xs hover:bg-orange-600 transition-all shadow-md shadow-orange-500/20 active:scale-95"
                    >
                      Inquire This Service <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="text-xs font-bold text-navy-900 hover:text-orange-500 transition-colors"
                    >
                      Request Free Estimate →
                    </button>
                  </div>
                </div>

                {/* RIGHT DELIVERABLES CHECKLIST */}
                <div className="lg:col-span-5 bg-navy-50/60 rounded-xl p-6 border border-navy-100">
                  <h3 className="text-xs font-black uppercase tracking-widest text-navy-950 mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-orange-500" /> Key Deliverables
                  </h3>
                  <ul className="space-y-3">
                    {service.deliverables.map((item, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2.5 text-xs text-navy-900/80 leading-snug">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WHY OUR ENGINEERING DRAWINGS MATTER */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">Structural Engineering Standards</h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
              Why Turnkey Steel &amp; Roofing Construction Saves You Lakhs
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                step: "01. Eliminate Fabrication Errors & Waste",
                desc: "Local fabricators without load calculations often guess column sizes or truss spans, causing structural sagging and wasting lakhs in miscut steel.",
              },
              {
                step: "02. 100% Cyclone & Weatherproof Integrity",
                desc: "Tamil Nadu's wind zones require IS 875 wind-load engineering, heavy baseplate anchors, and engineered gutters to prevent roof uplift and leaks.",
              },
              {
                step: "03. Single-Point Turnkey Accountability",
                desc: "No finger-pointing between separate designers, fabricators, and erectors. CINORS directly handles the entire project with certified structural warranty.",
              },
            ].map((c, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-50px" }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                whileHover={{ y: -6 }}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200 hover:border-orange-500/30 transition-all"
              >
                <h4 className="text-base font-bold text-navy-950 mb-2">{c.step}</h4>
                <p className="text-xs text-navy-900/70 leading-relaxed">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* INLINE ESTIMATE FORM */}
      <EstimateFormSection />

      <Footer />
      <FloatingWhatsApp />
      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
