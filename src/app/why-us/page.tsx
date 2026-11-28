"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Award,
  TrendingDown,
  Check,
  Phone,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsultationModal from "@/components/ConsultationModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EstimateFormSection from "@/components/EstimateFormSection";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { trustCards, siteConfig } from "@/data/siteData";

export default function WhyUsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const comparisonData = [
    {
      feature: "Structural Load & Wind Calculations",
      contractor: "Arbitrary column spacing and thumb-rules without wind load analysis",
      cinors: "Engineered to IS 875 wind velocity and IS 800 steel codes with structural certification",
    },
    {
      feature: "Steel Quality & Fabrication",
      contractor: "Second-hand or untreated mild steel with porous manual field welding",
      cinors: "High-grade structural steel, factory CNC cutting, certified welding & epoxy zinc phosphate primer",
    },
    {
      feature: "Roofing Variety & Technical Expertise",
      contractor: "Only basic GI corrugated tin sheets with crude screw fixings",
      cinors: "Full range: Tensile PVDF, Mangalore tile, PUF sandwich panels, UPVC, Pergolas, Shingles & GI",
    },
    {
      feature: "Waterproofing & Drainage Design",
      contractor: "Flat or poorly sloped roofs with ad-hoc flashings and recurring water leaks",
      cinors: "Calculated slope gradients, engineered heavy box gutters, sealed flashings, and 100% leak guarantee",
    },
    {
      feature: "Project Execution & Accountability",
      contractor: "Fragmented sub-contractors passing blame between welding, lifting, and roofing",
      cinors: "Direct single-point undertaking: design, factory fabrication, crane erection, and handover",
    },
    {
      feature: "After-Sales & Maintenance Support",
      contractor: "Zero response or support once final payment is collected",
      cinors: "Direct factory warranty, membrane re-tensioning, panel replacement, and regular structural maintenance",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main>
        {/* Hero Section */}
        <section className="relative py-16 sm:py-24 bg-gradient-to-b from-navy-50/60 to-white overflow-hidden border-b border-navy-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-widest mb-5"
              >
                <ShieldCheck className="w-4 h-4 text-orange-500" />
                150+ Structures Delivered Across Tamil Nadu
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-tight mb-6"
              >
                Built for Decades of Durability, <br />
                <span className="text-orange-500">Not Compromised by Shortcuts</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg text-navy-900/70 leading-relaxed mb-8 max-w-2xl mx-auto"
              >
                From industrial warehouses and tensile canopies to residential pergolas and tile roofs — discover why over 150+ clients across Tamil Nadu trust CINORS to directly design, fabricate, erect, and maintain their steel structures.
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
                  Book Free Project Consultation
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

            {/* Quick Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-16 max-w-4xl mx-auto"
            >
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center shadow-xs hover:border-orange-500/30 transition-all">
                <div className="text-3xl sm:text-4xl font-black text-orange-500 mb-1">
                  <AnimatedCounter value={150} suffix="+" />
                </div>
                <div className="text-xs sm:text-sm text-navy-900/60 font-semibold">Structures Successfully Built</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center shadow-xs hover:border-orange-500/30 transition-all">
                <div className="text-3xl sm:text-4xl font-black text-orange-500 mb-1">
                  <AnimatedCounter value={100} suffix="%" />
                </div>
                <div className="text-xs sm:text-sm text-navy-900/60 font-semibold">Direct Turnkey Undertaking</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center shadow-xs hover:border-orange-500/30 transition-all">
                <div className="text-3xl sm:text-4xl font-black text-orange-500 mb-1">38 Dists</div>
                <div className="text-xs sm:text-sm text-navy-900/60 font-semibold">Tamil Nadu Coverage</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center shadow-xs hover:border-orange-500/30 transition-all">
                <div className="text-3xl sm:text-4xl font-black text-orange-500 mb-1">
                  <AnimatedCounter value={100} suffix="%" />
                </div>
                <div className="text-xs sm:text-sm text-navy-900/60 font-semibold">Structural Durability Guarantee</div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6 Core Pillars Section */}
        <section className="py-16 sm:py-24 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3 block">
                Our Foundation
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 mb-4">
                The 6 Pillars of CINORS Quality
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "4rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mx-auto mt-2 mb-4"
              />
              <p className="text-navy-900/60 text-sm sm:text-base">
                Every drawing that leaves our studio passes rigorous engineering and architectural checks to guarantee practical construction on your plot.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {trustCards.map((card, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.12 }}
                  whileHover={{ y: -6 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 hover:border-orange-500/40 hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="p-3 bg-orange-50 rounded-xl w-fit mb-5 text-orange-500 group-hover:scale-110 transition-transform">
                    {card.icon}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-navy-950 mb-3">{card.title}</h3>
                  <p className="text-sm text-navy-900/60 leading-relaxed">
                    {card.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* The Real Risk Comparison Table */}
        <section className="py-16 sm:py-24 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3 block">
                Critical Comparison
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950 mb-4">
                Local Uncertified Fabricators vs. CINORS Turnkey Engineering
              </h2>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "4rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mx-auto mt-2 mb-4"
              />
              <p className="text-navy-900/60 text-sm sm:text-base">
                A single structural shortcut during fabrication or anchoring can cause catastrophic storm damage or persistent roof leaks. See how turnkey engineering protects your project.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, margin: "-50px" }}
              transition={{ duration: 0.5 }}
              className="overflow-x-auto"
            >
              <div className="min-w-[680px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg">
                <div className="grid grid-cols-12 bg-navy-950 p-4 text-xs sm:text-sm font-bold tracking-wider uppercase text-white">
                  <div className="col-span-4 text-navy-200">Construction Factor</div>
                  <div className="col-span-4 text-red-400 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-red-400" />
                    Unplanned Local Approach
                  </div>
                  <div className="col-span-4 text-orange-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-orange-400" />
                    CINORS Engineering Standard
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {comparisonData.map((row, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-12 p-4 text-sm items-center transition-colors ${
                        idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"
                      }`}
                    >
                      <div className="col-span-4 font-bold text-navy-950 pr-4">
                        {row.feature}
                      </div>
                      <div className="col-span-4 text-navy-900/70 pr-4 flex items-start gap-2">
                        <span className="text-red-500 font-bold mt-0.5">✕</span>
                        <span>{row.contractor}</span>
                      </div>
                      <div className="col-span-4 text-navy-950 font-semibold flex items-start gap-2">
                        <span className="text-orange-500 font-bold mt-0.5">✓</span>
                        <span className="text-orange-600">{row.cinors}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <div className="mt-8 text-center">
              <p className="text-xs sm:text-sm text-navy-900/60 font-medium">
                Direct turnkey execution with certified structural engineering eliminates expensive site rework, scrap wastage, and recurring maintenance headaches.
              </p>
            </div>
          </div>
        </section>

        {/* Why Engineering Blueprints Save Real Money */}
        <section className="py-16 sm:py-24 bg-slate-50/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.15),transparent_70%)] pointer-events-none" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.55 }}
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold mb-4">
                    <TrendingDown className="w-4 h-4" /> Cost &amp; Quality Efficiency
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white mb-4">
                    How CINORS Saves You ₹1,00,000+ on Steel &amp; Roofing Construction
                  </h3>
                  <p className="text-navy-100/70 leading-relaxed mb-6 text-sm sm:text-base">
                    Unplanned fabrication without structural load calculation leads to excessive scrap metal, improper gauge choices, and recurring water damage. With CINORS turnkey execution:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className="p-1 rounded-full bg-orange-500/20 text-orange-400 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="text-navy-100/80 text-sm">
                        Optimized section sizes (SHS, RHS, Built-up I-sections) to eliminate scrap metal loss.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-1 rounded-full bg-orange-500/20 text-orange-400 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="text-navy-100/80 text-sm">
                        Precision factory fabrication prevents on-site cutting errors, poor fit-ups, and field weld defects.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-1 rounded-full bg-orange-500/20 text-orange-400 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <span className="text-navy-100/80 text-sm">
                        Zero recurring leak expenses through engineered box gutters, flashing, and UV-sealed fasteners.
                      </span>
                    </li>
                  </ul>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, margin: "-50px" }}
                  transition={{ duration: 0.55 }}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 text-center flex flex-col justify-center items-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-400 mb-4">
                    <Award className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-white mb-2">Speak Directly With Our Senior Engineer</h4>
                  <p className="text-navy-200/60 text-sm mb-6 max-w-sm">
                    Have your plot survey sketch or dimensions handy? Let us examine it and point out key Vastu & structural points for free.
                  </p>
                  <div className="w-full flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="flex-1 px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold transition-all text-sm shadow-lg shadow-orange-500/20"
                    >
                      Request Free Plan Review
                    </button>
                    <a
                      href={`tel:+91${siteConfig.phone}`}
                      className="flex-1 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold border border-white/15 transition-all text-sm flex items-center justify-center gap-2"
                    >
                      <Phone className="w-4 h-4 text-orange-400" />
                      {siteConfig.formattedPhone}
                    </a>
                  </div>
                </motion.div>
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
