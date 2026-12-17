"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Phone,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsultationModal from "@/components/ConsultationModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EstimateFormSection from "@/components/EstimateFormSection";
import { siteConfig } from "@/data/siteData";

export default function GetQuotePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setIsModalOpen(true);
  }, []);

  const plotGuide = [
    {
      size: "20ft × 30ft",
      area: "600 sq.ft",
      type: "Residential Carport / Patio Canopy",
      features: "Tensile membrane canopy, modern flat-roof steel carport, or terracotta pergola outdoor roof.",
    },
    {
      size: "40ft × 60ft",
      area: "2,400 sq.ft",
      type: "Commercial Canopy / Cafe Rooftop",
      features: "Cantilevered architectural tensile structure or UPVC/PUF insulated roof with zero ground post obstructions.",
    },
    {
      size: "80ft × 150ft",
      area: "12,000 sq.ft",
      type: "Industrial Warehouse / Storage Shed",
      features: "Heavy structural steel framing, clear portal frames, gantry crane beams, and PUF insulated panel roofing.",
    },
    {
      size: "Custom / Any Span",
      area: "Any Dimension",
      type: "Bespoke Engineering & Retrofit",
      features: "Mangalore tiles, architectural shingles, skylights, or structural re-roofing and drainage maintenance.",
    },
  ];

  const stepsAfterSubmit = [
    {
      step: "1",
      title: "Structural Scoping Review",
      desc: "Within 24 hours, a structural engineer reviews your dimensions, site wind zone, and roofing preferences.",
    },
    {
      step: "2",
      title: "Material & Engineering Consultation",
      desc: "We discuss optimal roofing systems (Tensile, PUF, UPVC, Tile, Pergola, GI), clear spans, and erection logistics.",
    },
    {
      step: "3",
      title: "Itemized Engineering & Execution Quote",
      desc: "You receive a clear, itemized quotation covering structural engineering scope, fabrication materials, and on-site installation.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main>
        {/* Hero Section */}
        <section className="relative py-16 sm:py-24 bg-gradient-to-b from-navy-50/60 to-white overflow-hidden border-b border-navy-100 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-widest mb-5"
            >
              <Calculator className="w-4 h-4 text-orange-500" />
              Free Consultation &amp; Itemized Quotation
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-tight mb-6"
            >
              Get Your Custom Roofing &amp; <br />
              <span className="text-orange-500">Steel Structure Estimate</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-navy-900/70 leading-relaxed mb-8 max-w-2xl mx-auto"
            >
              Request an engineering-backed cost estimate for your residential, commercial, or industrial roofing project across Tamil Nadu. Clear technical guidance with zero obligation.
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
                Request Free Consultation <ArrowRight className="w-4 h-4" />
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

        {/* Interactive Estimator Form */}
        <EstimateFormSection onOpenConsultation={() => setIsModalOpen(true)} />

        {/* What Happens Next Section */}
        <section className="py-16 sm:py-24 bg-slate-50/70 border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3 block">
                Simple & Transparent
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 mb-4">
                What Happens After You Inquire?
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "4rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mx-auto mt-2 mb-4"
              />
              <p className="text-navy-900/60 text-sm sm:text-base">
                No pushy sales calls. Just direct technical guidance from qualified civil engineers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {stepsAfterSubmit.map((s, idx) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.45, delay: idx * 0.12 }}
                  whileHover={{ y: -6 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 hover:border-orange-500/40 hover:shadow-xl transition-all shadow-xs"
                >
                  <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-500 font-black text-xl mb-6">
                    {s.step}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-navy-950 mb-3">{s.title}</h3>
                  <p className="text-navy-900/60 text-sm leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Standard Plot Sizes Guide */}
        <section className="py-16 sm:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3 block">
                Structure Reference
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 mb-4">
                Typical Structure Dimensions We Engineer
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "4rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mx-auto mt-2 mb-4"
              />
              <p className="text-navy-900/60 text-sm sm:text-base">
                Not sure what roofing system or steel framing fits your site? Here is how we typically engineer popular structure types across Tamil Nadu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {plotGuide.map((p, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.45, delay: (idx % 2) * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-slate-50/80 border border-slate-200 rounded-2xl p-6 hover:border-orange-500/30 hover:bg-white transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xl font-bold text-navy-950">{p.size}</span>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-orange-50 text-orange-600 border border-orange-200">
                      {p.area}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-orange-600 mb-2">{p.type}</div>
                  <p className="text-sm text-navy-900/60 leading-relaxed">{p.features}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
