"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Compass,
  Layers,
  Home,
  CheckCircle2,
  Clock,
  ArrowRight,
  Check,
  Phone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsultationModal from "@/components/ConsultationModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EstimateFormSection from "@/components/EstimateFormSection";
import { siteConfig } from "@/data/siteData";

export default function ProcessPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const detailedSteps = [
    {
      step: "01",
      title: "Site Assessment & Structural Engineering Design",
      timeline: "Phase 1",
      icon: <Compass className="w-8 h-8 text-orange-500" />,
      description: "We analyze your site dimensions, ground conditions, required clear spans, and wind load exposure. Our structural team models high-tensile steel frames and roofing geometries in detailed 2D and 3D.",
      activities: [
        "Site span, clearance height & functional load analysis",
        "Wind speed & cyclone load calculations adhering to IS 875 & IS 800",
        "Foundation footing & anchor bolt baseplate detailing",
        "Roofing material selection (Tensile, PUF, UPVC, Tile, Pergola, GI)",
      ],
      output: "Detailed 2D & 3D Structural Engineering Drawings",
    },
    {
      step: "02",
      title: "Blueprint-Governed Structural Fabrication",
      timeline: "Phase 2",
      icon: <Layers className="w-8 h-8 text-orange-500" />,
      description: "Structural steel components are fabricated under engineering oversight strictly matching our design drawings. Columns, rafters, trusses, and purlins are cut, welded, and anti-corrosion coated.",
      activities: [
        "Precision steel cutting and bolt-hole plate detailing",
        "Structural welding inspected against IS 800 benchmarks",
        "Mechanical surface prep & dual-coat anti-corrosive primer application",
        "Quality control inspection & dimension tolerance verification",
      ],
      output: "Verified Structural Steel Ready for Site Erection",
    },
    {
      step: "03",
      title: "Supervised On-Site Erection & Roofing Installation",
      timeline: "Phase 3",
      icon: <Home className="w-8 h-8 text-orange-500" />,
      description: "Coordinated rigging and erection teams mobilize to your site under engineering oversight to anchor steel columns, lift trusses, torque connection bolts, and install the roofing system.",
      activities: [
        "Foundation bolt setting & precision column plumb alignment",
        "Coordinated truss lifting and purlin grid assembly",
        "Installation of roofing panels / tensile membrane with storm-safe fixings",
        "Heavy-duty box gutters, flashing, barge boards & ridge sealing",
      ],
      output: "Erected Weather-Tight Structural Framework",
    },
    {
      step: "04",
      title: "Weatherproofing Audit, Handover & Ongoing Support",
      timeline: "Phase 4",
      icon: <FileText className="w-8 h-8 text-orange-500" />,
      description: "We perform a comprehensive structural integrity audit, check weld connections, verify water runoff slopes, and provide documentation plus ongoing maintenance guidance.",
      activities: [
        "Full structural bolt torque check and weld visual inspection",
        "Water-flow gradient testing to verify proper drainage and gutter flow",
        "Project handover with engineering documentation and maintenance guidelines",
        "Scheduled maintenance support, panel servicing & tensile re-tensioning",
      ],
      output: "Completed Project Handover & Maintenance Support",
    },
  ];

  const packageDeliverables = [
    "Structural 2D/3D Engineering Drawings & Details",
    "Blueprint-Controlled High-Tensile Steel Framework",
    "Choice of Tensile, PUF, UPVC, Mangalore Tile, Pergola or GI Roofing",
    "IS 875 Wind-Load & Cyclone-Resistant Engineering",
    "Epoxy Zinc Phosphate Anti-Corrosion Primer & Top Coat",
    "Safe On-Site Column & Framework Erection",
    "Engineered Box Gutters, Flashing & Downspout Integration",
    "EPDM-Washer Sealed Fasteners with Weather Caps",
    "Dedicated Site Safety & Engineering Supervision",
    "Ongoing Maintenance, Repair & Re-Tensioning Support",
  ];

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main>
        {/* Hero Section */}
        <section className="relative py-16 sm:py-24 bg-gradient-to-b from-navy-50/60 to-white overflow-hidden border-b border-navy-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-widest mb-5"
            >
              <Clock className="w-4 h-4 text-orange-500" />
              Engineering-Led Execution
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-tight mb-6"
            >
              Our 4-Stage Steel &amp; Roofing <br />
              <span className="text-orange-500">Construction Workflow</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-navy-900/70 leading-relaxed mb-8 max-w-2xl mx-auto"
            >
              From structural engineering calculations and blueprint-controlled fabrication to safe on-site erection and scheduled maintenance — disciplined, transparent, and durable.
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
                Start Your Project Today
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`tel:+91${siteConfig.phone}`}
                className="px-8 py-4 border border-navy-200 bg-white text-navy-950 rounded-md font-bold text-sm sm:text-base hover:bg-navy-50 transition-all flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-orange-500" />
                Call: {siteConfig.formattedPhone}
              </a>
            </motion.div>
          </div>
        </section>

        {/* The 4 Detailed Steps Timeline */}
        <section className="py-16 sm:py-24 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="space-y-10">
              {detailedSteps.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-6 sm:p-10 hover:border-orange-500/40 hover:shadow-xl transition-all shadow-xs relative overflow-hidden"
                >
                  <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Step badge & icon */}
                    <div className="flex items-center gap-4 lg:flex-col lg:items-start shrink-0">
                      <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-500">
                        {item.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-3xl sm:text-4xl font-black text-orange-500">
                          {item.step}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-wider text-navy-900/60 bg-slate-100 px-2.5 py-1 rounded-md mt-1 w-fit">
                          {item.timeline}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <h2 className="text-2xl sm:text-3xl font-black text-navy-950 mb-3 tracking-tight">
                        {item.title}
                      </h2>
                      <p className="text-navy-900/70 text-sm sm:text-base mb-6 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                        {item.activities.map((act, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-navy-900/70">
                            <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                            <span>{act}</span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs uppercase tracking-wider font-bold text-navy-900/50">
                          Stage Deliverable:
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-orange-600">
                          {item.output}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* What You Receive - Package Deliverables */}
        <section className="py-16 sm:py-24 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3 block">
                Complete Deliverables
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 mb-4">
                What&apos;s Included in Your Engineering &amp; Execution Scope
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "4rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mx-auto mt-2 mb-4"
              />
              <p className="text-navy-900/60 text-sm sm:text-base">
                You receive clear, print-ready structural drawings and detailing formatted for accurate execution by fabricators, site engineers, and erection crews.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
              {packageDeliverables.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: (idx % 2) * 0.08 }}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 flex items-start gap-3.5 hover:border-orange-500/40 hover:bg-white transition-all shadow-xs"
                >
                  <div className="p-1 rounded-full bg-orange-50 text-orange-600 shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm text-navy-950 font-bold">
                    {item}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* What We Need From You Section */}
        <section className="py-16 sm:py-24 bg-slate-50/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-orange-400 font-bold tracking-widest text-xs uppercase mb-2 block">
                  Preparation Guide
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-white mt-1 mb-3">
                  What Information Do We Need From You?
                </h3>
                <p className="text-navy-200/60 text-sm">
                  To prepare your structural estimate and layout swiftly, share these details when contacting us:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    num: "1",
                    title: "Structure Dimensions",
                    desc: "Length, breadth & clear height (e.g. 30x50 ft, 5,000 sq.ft).",
                  },
                  {
                    num: "2",
                    title: "Roofing Preference",
                    desc: "Tensile, Mangalore tile, PUF, UPVC, Pergola, Shingles, or GI.",
                  },
                  {
                    num: "3",
                    title: "Project Sector",
                    desc: "Industrial warehouse, commercial canopy, or residential roof.",
                  },
                  {
                    num: "4",
                    title: "Site Location",
                    desc: "City or district in Tamil Nadu for wind-load calculation.",
                  },
                ].map((prep, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, margin: "-40px" }}
                    transition={{ duration: 0.45, delay: idx * 0.1 }}
                    className="bg-white/5 border border-white/10 p-5 rounded-2xl text-center"
                  >
                    <div className="text-orange-400 font-black text-2xl mb-2">{prep.num}</div>
                    <h4 className="font-bold text-white mb-1">{prep.title}</h4>
                    <p className="text-xs text-navy-200/60">{prep.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Estimate Form Section */}
        <EstimateFormSection onOpenConsultation={() => setIsModalOpen(true)} />
      </main>

      <Footer />
      <FloatingWhatsApp />
      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
