"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HelpCircle,
  ChevronDown,
  Mail,
  Phone,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsultationModal from "@/components/ConsultationModal";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import EstimateFormSection from "@/components/EstimateFormSection";
import { siteConfig } from "@/data/siteData";

interface ExtendedFAQ {
  question: string;
  answer: string;
  category: "General" | "Roofing" | "Steel Buildings" | "Execution & Maintenance";
}

export default function FAQPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const allFaqs: ExtendedFAQ[] = [
    {
      category: "General",
      question: "How do I get started with CINORS?",
      answer: "Getting started is simple! Click 'Book Free Consultation' or submit our online estimate form with your site dimensions and location in Tamil Nadu. Our structural engineering team will review your requirements, recommend the best roofing or steel structure system, and provide a clear engineering and execution proposal.",
    },
    {
      category: "General",
      question: "Which areas in Tamil Nadu do you cover?",
      answer: "We provide engineering design and on-site project execution across Tamil Nadu, focusing on major industrial and residential hubs including Chennai, Coimbatore, Trichy, Madurai, Salem, and surrounding regions.",
    },
    {
      category: "General",
      question: "How does CINORS handle the project from start to finish?",
      answer: "We provide single-point accountability. Our qualified structural engineers calculate wind loads and connection details to IS codes, oversee blueprint-governed steel fabrication, and coordinate safe on-site erection and handover.",
    },
    {
      category: "General",
      question: "How many structures has CINORS engineered so far?",
      answer: "Our engineering team has calculated and designed over 150+ structures across Tamil Nadu, ranging from commercial tensile canopies and vehicle parking bays to industrial sheds and residential pergolas.",
    },
    {
      category: "Roofing",
      question: "What types of roofing systems do you provide?",
      answer: "We engineer and install all major roofing systems: architectural tensile membrane canopies, PUF insulated sandwich panels, multi-layer UPVC anti-corrosive sheets, traditional Mangalore clay tiles, Galvalume GI profile sheets, and steel pergolas.",
    },
    {
      category: "Roofing",
      question: "How durable are tensile fabric roofs in Tamil Nadu's monsoon and winds?",
      answer: "Our tensile roofs use premium architectural PVDF membranes engineered to Indian Standard IS 875 wind velocity codes. They withstand monsoon storms, deflect harsh UV radiation, shed rainwater rapidly, and feature self-cleaning top coatings.",
    },
    {
      category: "Roofing",
      question: "Which roofing material provides the best heat insulation?",
      answer: "PUF (Polyurethane Foam) insulated sandwich panels provide the highest thermal performance, reducing indoor ambient temperatures by 8°C to 10°C. UPVC sheets and traditional Mangalore clay tiles also provide excellent natural insulation and sound dampening during heavy rain.",
    },
    {
      category: "Steel Buildings",
      question: "Do you construct commercial and industrial steel warehouses?",
      answer: "Yes, we engineer structural drawings and coordinate erection for Pre-Engineered Buildings (PEB), factory sheds, industrial logistics warehouses, and large-span commercial vehicle parking bays with clear spans, gantry crane provisions, and mezzanine decks.",
    },
    {
      category: "Steel Buildings",
      question: "How do you protect steel structures from corrosion and rust?",
      answer: "All structural steel components undergo thorough surface preparation, followed by dual-coat anti-corrosive primer and polyurethane (PU) or enamel top coating, ensuring long-term rust resistance in Tamil Nadu's climate.",
    },
    {
      category: "Execution & Maintenance",
      question: "Do you provide repairs and maintenance for existing roofs?",
      answer: "Yes! We offer dedicated structural maintenance services including tensile membrane re-tensioning, replacement of rusted or damaged roofing panels, gutter leak waterproofing, and anti-rust recoating.",
    },
    {
      category: "Execution & Maintenance",
      question: "How is pricing calculated for roofing and steel structures?",
      answer: "Pricing is transparent and based on square footage, required clear span, steel tonnage, and selected roofing material (Tensile, PUF, UPVC, Tile, Pergola, or GI). Contact us with your dimensions for a customized estimate.",
    },
  ];

  const categories = ["All", "General", "Roofing", "Steel Buildings", "Execution & Maintenance"];

  const filteredFaqs = allFaqs.filter((item) => {
    if (activeCategory === "All") return true;
    return item.category === activeCategory;
  });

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
              <HelpCircle className="w-4 h-4 text-orange-500" />
              Frequently Answered Questions
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-tight mb-6"
            >
              Got Questions? <br />
              <span className="text-orange-500">We Have Clear Answers.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg text-navy-900/70 leading-relaxed mb-8 max-w-2xl mx-auto"
            >
              Find clear answers to common questions about roofing materials, structural steel engineering, coordinated erection, and maintenance support.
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
                Book Free Consultation <ArrowRight className="w-4 h-4" />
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

        {/* Filter Categories & FAQ Accordion */}
        <section className="py-16 sm:py-24 bg-slate-50/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCategory(cat);
                    setExpandedIndex(null);
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                      : "bg-white text-navy-900 hover:bg-slate-100 border border-slate-200 shadow-xs"
                  }`}
                >
                  {cat === "All" ? "All Questions" : cat}
                </button>
              ))}
            </div>

            {/* Accordion List */}
            <div className="space-y-4">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = expandedIndex === idx;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, margin: "-40px" }}
                    transition={{ duration: 0.35, delay: (idx % 6) * 0.06 }}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:border-orange-500/40 transition-colors"
                  >
                    <button
                      onClick={() => setExpandedIndex(isOpen ? null : idx)}
                      className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 font-bold text-navy-950 focus:outline-none cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-orange-500 shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-5 sm:px-6 pb-6 pt-1 text-navy-900/70 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>

            {/* Support Callout Box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false }}
              transition={{ duration: 0.5 }}
              className="mt-16 bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center shadow-lg"
            >
              <h3 className="text-xl sm:text-2xl font-black text-navy-950 mb-2">Have a Custom Site or Span Requirement?</h3>
              <p className="text-navy-900/60 text-sm max-w-lg mx-auto mb-6">
                Every structure and site condition is unique. Call our engineering desk directly or email us to get clear technical guidance for your project.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a
                  href={`tel:+91${siteConfig.phone}`}
                  className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/20"
                >
                  <Phone className="w-4 h-4" />
                  Call: {siteConfig.formattedPhone}
                </a>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-950 font-bold border border-slate-200 text-sm flex items-center gap-2"
                >
                  <Mail className="w-4 h-4 text-orange-500" />
                  {siteConfig.email}
                </a>
              </div>
            </motion.div>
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
