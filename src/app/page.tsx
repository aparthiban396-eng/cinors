"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  MapPin,
  AlertTriangle,
  X,
  ChevronDown,
  Check,
  ShieldCheck,
  Star,
  PenLine,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ConsultationModal from "@/components/ConsultationModal";
import ReviewModal from "@/components/ReviewModal";
import ShowcaseModal from "@/components/ShowcaseModal";
import { ShowcaseCardItem } from "@/components/ShowcaseCardItem";
import EstimateFormSection from "@/components/EstimateFormSection";
import AnimatedCounter from "@/components/AnimatedCounter";

import {
  siteConfig,
  trustCards,
  services,
  processSteps,
  showcaseItems,
  faqs,
  initialReviews,
  reportLeadConversion,
} from "@/data/siteData";
import { ShowcaseItem, Review } from "@/types";

export default function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [heroFormStatus, setHeroFormStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [heroFormData, setHeroFormData] = useState({
    name: "",
    phone: "",
    email: "",
    location: "",
    plotSize: "",
    service: "Complete Steel & Roofing (Design + Execution)",
    stage: "Planning & Estimating",
  });
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const [selectedShowcaseItem, setSelectedShowcaseItem] = useState<ShowcaseItem | null>(null);
  const [activeGalleryImage, setActiveGalleryImage] = useState<string>("");
  const [showVideoPlayer, setShowVideoPlayer] = useState<boolean>(false);
  const [activeShowcaseTag, setActiveShowcaseTag] = useState<string>("All");
  const [isAutoplayEnabled] = useState<boolean>(true);

  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeroFormStatus("submitting");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: "a479e76f-57bf-4088-822f-fbf39250b246",
          subject: `New Estimate Request — ${heroFormData.name} | ${heroFormData.service} | ${heroFormData.location}`,
          from_name: "CINORS Website",
          name: heroFormData.name,
          phone: heroFormData.phone,
          email: heroFormData.email || "Not provided",
          "Site Location": heroFormData.location,
          "Approx. Dimensions / Span": heroFormData.plotSize || "Not specified",
          "Service Required": heroFormData.service,
          "Current Stage": heroFormData.stage,
          botcheck: "",
        }),
      });

      const data = await response.json();
      if (data.success) {
        setHeroFormStatus("success");
        reportLeadConversion();
      } else {
        setHeroFormStatus("error");
      }
    } catch {
      setHeroFormStatus("error");
    }
  };

  // History & Back button management: closing modal on back instead of leaving website
  const isPopstateClosingRef = useRef(false);

  const handleOpenShowcaseModal = useCallback((item: ShowcaseItem, activeImg?: string) => {
    setSelectedShowcaseItem(item);
    setShowVideoPlayer(Boolean(item.video));
    setActiveGalleryImage(activeImg || (item.gallery ? item.gallery[0] : item.image));
    if (typeof window !== "undefined") {
      window.history.pushState({ modal: "showcase", id: item.id }, "", `#project-${item.id}`);
    }
  }, []);

  const handleCloseShowcaseModal = useCallback(() => {
    setSelectedShowcaseItem(null);
    if (typeof window !== "undefined" && window.location.hash.startsWith("#project-")) {
      if (!isPopstateClosingRef.current) {
        window.history.back();
      }
    }
  }, []);

  const handleOpenConsultationModal = useCallback(() => {
    setIsModalOpen(true);
    if (typeof window !== "undefined") {
      window.history.pushState({ modal: "consultation" }, "", "#consultation");
    }
  }, []);

  const handleCloseConsultationModal = useCallback(() => {
    setIsModalOpen(false);
    if (typeof window !== "undefined" && window.location.hash === "#consultation") {
      if (!isPopstateClosingRef.current) {
        window.history.back();
      }
    }
  }, []);

  const handleOpenReviewModal = useCallback(() => {
    setIsReviewModalOpen(true);
    if (typeof window !== "undefined") {
      window.history.pushState({ modal: "review" }, "", "#review");
    }
  }, []);

  const handleCloseReviewModal = useCallback(() => {
    setIsReviewModalOpen(false);
    if (typeof window !== "undefined" && window.location.hash === "#review") {
      if (!isPopstateClosingRef.current) {
        window.history.back();
      }
    }
  }, []);

  const handleAddReview = useCallback((newReview: Review) => {
    setReviews((prev) => [newReview, ...prev]);
  }, []);

  // Popstate listener: closes open modal on browser/phone back button without exiting the website
  useEffect(() => {
    const handlePopState = () => {
      isPopstateClosingRef.current = true;
      setSelectedShowcaseItem(null);
      setIsModalOpen(false);
      setIsReviewModalOpen(false);
      setTimeout(() => {
        isPopstateClosingRef.current = false;
      }, 100);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Modal gallery image navigation
  const handleNextShowcaseImage = useCallback(() => {
    if (!selectedShowcaseItem?.gallery || selectedShowcaseItem.gallery.length <= 1) return;
    setShowVideoPlayer(false);
    setActiveGalleryImage((prev) => {
      const gallery = selectedShowcaseItem.gallery!;
      const currentIdx = gallery.indexOf(prev);
      const nextIdx = currentIdx === -1 ? 1 : (currentIdx + 1) % gallery.length;
      return gallery[nextIdx];
    });
  }, [selectedShowcaseItem]);

  const handlePrevShowcaseImage = useCallback(() => {
    if (!selectedShowcaseItem?.gallery || selectedShowcaseItem.gallery.length <= 1) return;
    setShowVideoPlayer(false);
    setActiveGalleryImage((prev) => {
      const gallery = selectedShowcaseItem.gallery!;
      const currentIdx = gallery.indexOf(prev);
      const prevIdx = currentIdx === -1 ? gallery.length - 1 : (currentIdx - 1 + gallery.length) % gallery.length;
      return gallery[prevIdx];
    });
  }, [selectedShowcaseItem]);

  // Autoplay inside modal
  useEffect(() => {
    if (!isAutoplayEnabled || !selectedShowcaseItem || showVideoPlayer) return;
    const gallery = selectedShowcaseItem.gallery;
    if (gallery && gallery.length > 1) {
      const interval = setInterval(() => {
        setActiveGalleryImage((prev) => {
          const currentIdx = gallery.indexOf(prev);
          const nextIdx = currentIdx === -1 ? 1 : (currentIdx + 1) % gallery.length;
          return gallery[nextIdx];
        });
      }, 3500);
      return () => clearInterval(interval);
    }
  }, [isAutoplayEnabled, selectedShowcaseItem, showVideoPlayer]);

  const triggerQuickWhatsApp = useCallback((context: string) => {
    const message = `Hi CINORS, I am interested in your ${context}. I would like to get a quote and consultation for my roofing / steel structure project.`;
    window.open(siteConfig.getWhatsAppUrl(message), "_blank");
  }, []);

  const filteredShowcaseItems = showcaseItems.filter((item) => {
    if (activeShowcaseTag === "All") return true;
    return item.tag?.toLowerCase() === activeShowcaseTag.toLowerCase();
  });

  return (
    <div className="relative min-h-screen selection:bg-orange-500 selection:text-white overflow-x-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-navy-50/40 to-transparent -z-10 pointer-events-none" />

      {/* GLOBAL NAVBAR */}
      <Navbar onOpenModal={handleOpenConsultationModal} />

      {/* HERO SECTION */}
      <section className="relative min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-80px)] flex items-center py-10 md:py-20 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-navy-50 border border-navy-100 text-navy-950 font-bold text-xs uppercase tracking-widest mb-5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              Serving All Over Tamil Nadu • Residential • Commercial • Industrial
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl lg:text-6xl font-black text-navy-950 tracking-tight leading-[1.08] mb-5"
            >
              Engineering-Led <br className="hidden sm:inline" />
              <span className="text-orange-500">Tensile Roofing</span> <br />
              &amp; Steel Structures
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm sm:text-lg text-navy-900/70 max-w-xl mb-7 leading-relaxed"
            >
              Backed by 150+ structures engineered across Tamil Nadu, CINORS bridges the gap between structural calculation, precision fabrication, and safe on-site erection for canopies, roofs, and steel buildings.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto"
            >
              <button
                onClick={handleOpenConsultationModal}
                className="px-6 sm:px-8 py-3.5 sm:py-4 bg-orange-500 text-white rounded-md font-bold text-sm sm:text-base hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/25 flex items-center justify-center gap-2 group active:scale-98"
              >
                Get Free Project Quote <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <Link
                href="/services/"
                className="px-6 sm:px-8 py-3.5 sm:py-4 border border-navy-200 bg-white/50 backdrop-blur text-navy-950 rounded-md font-bold text-sm sm:text-base hover:bg-navy-50 hover:border-navy-300 transition-all text-center flex items-center justify-center"
              >
                View Services
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 grid grid-cols-3 gap-3 sm:gap-8 pt-6 border-t border-navy-100 w-full max-w-xl"
            >
              <div>
                <span className="block font-black text-base sm:text-2xl text-navy-950">
                  <AnimatedCounter value={150} suffix="+" />
                </span>
                <span className="block text-[10px] sm:text-xs text-navy-900/60 font-semibold uppercase tracking-wider mt-0.5 leading-tight">
                  Structures Engineered
                </span>
              </div>
              <div>
                <span className="block font-black text-base sm:text-2xl text-navy-950">
                  IS Codes
                </span>
                <span className="block text-[10px] sm:text-xs text-navy-900/60 font-semibold uppercase tracking-wider mt-0.5 leading-tight">
                  875 &amp; 800 Standard
                </span>
              </div>
              <div>
                <span className="block font-black text-base sm:text-2xl text-navy-950">
                  Pan-TN
                </span>
                <span className="block text-[10px] sm:text-xs text-navy-900/60 font-semibold uppercase tracking-wider mt-0.5 leading-tight">
                  Project Execution
                </span>
              </div>
            </motion.div>
          </div>

          {/* HERO FAST ESTIMATE FORM */}
          <div className="lg:col-span-6 flex justify-center w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-lg relative"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/20 via-orange-600/10 to-transparent rounded-3xl blur-xl" />
              <div className="relative bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-2xl">
                {heroFormStatus === "success" ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                      <Check className="w-8 h-8 stroke-[3]" />
                    </div>
                    <h3 className="text-xl font-black text-navy-950 mb-2">Quote Request Received!</h3>
                    <p className="text-navy-900/70 text-sm leading-relaxed mb-4">
                      Thank you, <strong className="text-navy-950">{heroFormData.name}</strong>. Our structural engineering team will review your requirements and reach out to <strong className="text-orange-500">{heroFormData.phone}</strong> shortly.
                    </p>
                    <button
                      onClick={() => {
                        setHeroFormStatus("idle");
                        setHeroFormData({
                        name: "",
                        phone: "",
                        email: "",
                        location: "",
                        plotSize: "",
                        service: "Complete Steel & Roofing (Design + Execution)",
                        stage: "Planning & Estimating",
                      });
                    }}
                    className="px-5 py-2.5 rounded-lg bg-navy-950 hover:bg-navy-900 text-white text-xs font-bold transition-all"
                  >
                    Submit Another Requirement
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3 mb-5 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] font-black uppercase text-orange-500 tracking-wider block">
                        Free Estimate • Fast Engineering Review
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-navy-950 tracking-tight">
                        Request Free Estimate
                      </h3>
                      <p className="text-navy-900/55 text-xs mt-0.5">We&apos;ll reply within 24 hours. No spam, ever.</p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-orange-50 text-orange-600 border border-orange-200 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      150+ Engineered
                    </span>
                  </div>

                  {heroFormStatus === "error" && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                      Something went wrong. Email us directly at{" "}
                      <a href="mailto:contact@cinors.in" className="underline font-bold">contact@cinors.in</a>
                    </div>
                  )}

                  <form onSubmit={handleHeroSubmit} className="space-y-3.5">
                    {/* Spam prevention */}
                    <input type="checkbox" name="botcheck" className="hidden" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rajesh Kumar"
                          value={heroFormData.name}
                          onChange={(e) => setHeroFormData({ ...heroFormData, name: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 placeholder-navy-900/40 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 98XXXXXX00"
                          value={heroFormData.phone}
                          onChange={(e) => setHeroFormData({ ...heroFormData, phone: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 placeholder-navy-900/40 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                        Email Address <span className="text-navy-900/40 font-normal normal-case">(optional)</span>
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. yourname@gmail.com"
                        value={heroFormData.email}
                        onChange={(e) => setHeroFormData({ ...heroFormData, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 placeholder-navy-900/40 outline-none transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                          Site / City Location *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Chennai / Coimbatore"
                          value={heroFormData.location}
                          onChange={(e) => setHeroFormData({ ...heroFormData, location: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 placeholder-navy-900/40 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                          Approx. Dimensions / Span
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 30×40 ft"
                          value={heroFormData.plotSize}
                          onChange={(e) => setHeroFormData({ ...heroFormData, plotSize: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 placeholder-navy-900/40 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                        Structure / Roofing Service Required
                      </label>
                      <select
                        value={heroFormData.service}
                        onChange={(e) => setHeroFormData({ ...heroFormData, service: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 outline-none transition-all"
                      >
                        {[
                          "Complete Steel & Roofing (Design + Execution)",
                          "Tensile Roofing & Carport Canopy",
                          "Steel Warehouse / Industrial Shed",
                          "PUF Insulated Panel Roofing",
                          "UPVC Heat-Resistant Roofing",
                          "Mangalore Tile / Shingles Roof",
                          "Pergola & Terracotta Structure",
                          "Structural Steel Fabrication & Erection",
                          "Roof Maintenance & Leak Repair",
                          "Structural Engineering Design"
                        ].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-navy-950 uppercase tracking-wider mb-1">
                        Current Project Stage
                      </label>
                      <select
                        value={heroFormData.stage}
                        onChange={(e) => setHeroFormData({ ...heroFormData, stage: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500/20 rounded-lg px-3.5 py-2 text-sm text-navy-950 outline-none transition-all"
                      >
                        {[
                          "Planning & Estimating",
                          "Ready for Fabrication & Erection",
                          "Under Construction (Need Steel/Roofing)",
                          "Existing Structure (Need Repair/Maintenance)",
                          "Just Exploring Material Options"
                        ].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={heroFormStatus === "submitting"}
                      className="w-full mt-2 py-3 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-extrabold text-sm sm:text-base transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                    >
                      {heroFormStatus === "submitting" ? (
                        <span>Sending Request...</span>
                      ) : (
                        <>
                          <span>Send Request to CINORS</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <p className="text-center text-[10px] text-navy-900/40 pt-1 leading-relaxed">
                      Your details are sent securely to contact@cinors.in. Read our{" "}
                      <Link href="/privacy-policy/" className="underline hover:text-orange-500">Privacy Policy</Link>.
                    </p>
                  </form>
                </>
              )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WHY US SECTION */}
      <section id="why-us" className="py-16 sm:py-20 bg-navy-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(249,115,22,0.1),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
              150+ Structures Engineered
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Why Clients Choose CINORS
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {trustCards.map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.12 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="p-6 sm:p-8 rounded-xl glass-dark-card hover:border-orange-500/40 hover:bg-navy-900/80 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center mb-5 group-hover:bg-orange-500/10 transition-colors">
                  {card.icon}
                </div>
                <h4 className="text-lg sm:text-xl font-bold mb-3 tracking-tight group-hover:text-orange-400 transition-colors">
                  {card.title}
                </h4>
                <p className="text-sm text-navy-100/70 leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/why-us/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-all shadow-lg shadow-orange-500/25"
            >
              Explore Why Us Comparison &amp; Credentials <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES HIGHLIGHT */}
      <section id="services" className="py-16 sm:py-20 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
              Integrated Services
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
              Roofing, Steel Fabrication &amp; Erection Services
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
            <p className="text-navy-900/60 mt-4 text-sm sm:text-base">
              From residential pergolas and tensile canopies to massive industrial warehouses and commercial roofing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {services.map((service, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-60px" }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.12 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="p-6 sm:p-8 rounded-xl bg-white border border-slate-200/80 hover:border-orange-500/30 hover:shadow-xl transition-all duration-300 group relative overflow-hidden shadow-xs"
              >
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-orange-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom duration-300" />
                <div className="w-14 h-14 rounded-lg bg-navy-50/50 flex items-center justify-center mb-5 group-hover:bg-orange-500/10 transition-colors">
                  {service.icon}
                </div>
                <h4 className="text-lg sm:text-xl font-bold text-navy-950 mb-3 tracking-tight group-hover:text-orange-500 transition-colors">
                  {service.title}
                </h4>
                <p className="text-sm text-navy-900/60 leading-relaxed mb-5">{service.description}</p>
                <Link
                  href="/services/"
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-500 hover:text-orange-600 transition-colors uppercase tracking-wider"
                >
                  View Details &amp; Deliverables <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/services/"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-sm transition-all"
            >
              Explore Full Breakdown of All Services <ArrowRight className="w-4 h-4 text-orange-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROBLEM / SOLUTION COMPARISON */}
      <section className="py-16 sm:py-20 bg-white border-y border-slate-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
              Structural Durability
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
              Avoid Substandard Fabrication &amp; Leaky Roofs
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
            <p className="text-navy-900/60 mt-4 text-sm sm:text-base">
              Substandard fabrication and cheap materials lead to catastrophic storm damage, joint corrosion, and recurrent leaks.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch">
            {/* LEFT CARD: CRITICAL RISKS */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: "-70px" }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 sm:p-8 rounded-2xl bg-red-50/40 border border-red-200/90 relative overflow-hidden flex flex-col justify-between h-full shadow-xs"
            >
              <div>
                <span className="px-3 py-1 rounded bg-red-600 text-white font-bold text-[10px] uppercase tracking-wider inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3" /> The Expensive Risks
                </span>
                <h4 className="text-xl sm:text-2xl font-black text-navy-950 mt-4 mb-3 tracking-tight leading-snug">
                  Critical Risks of Unplanned Fabrication
                </h4>
                <p className="text-xs sm:text-sm text-navy-900/70 mb-6 leading-relaxed">
                  Building without proper structural load engineering leads to joint fatigue, roof detachment, water damage, and costly reworks.
                </p>
                <div className="space-y-3.5">
                  {[
                    {
                      title: "Weak Trusses & Wind Uplift Failure",
                      desc: "Uncalculated wind load and poor baseplate anchoring lead to roof sheet detachment during monsoon storms.",
                    },
                    {
                      title: "Severe Rust & Weld Joint Cracking",
                      desc: "Untreated steel and substandard manual welding cause premature structural weakening in coastal climates.",
                    },
                    {
                      title: "Persistent Leaks & Inadequate Slope",
                      desc: "Improper fall gradient, poor flashing, and unsealed fastener holes ruin interiors, goods, and machinery.",
                    },
                    {
                      title: "Fragmented Contractors & Blame Games",
                      desc: "Hiring separate designers, fabricators, and erectors leads to zero accountability when defects occur.",
                    },
                  ].map((risk, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white/90 border border-red-100 shadow-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <div>
                        <h5 className="font-bold text-xs sm:text-sm text-navy-950 leading-tight">
                          {risk.title}
                        </h5>
                        <p className="text-[11px] text-navy-900/60 mt-0.5 leading-snug">{risk.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-red-200/70 flex items-center justify-between gap-4 flex-wrap bg-red-100/40 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-4 sm:p-5 rounded-b-2xl">
                <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Costly Site Rework:</span>
                </div>
                <span className="text-xs font-black text-red-700 bg-white px-2.5 py-1 rounded border border-red-200 shadow-xs">
                  High Rework &amp; Repair Risk
                </span>
              </div>
            </motion.div>

            {/* RIGHT CARD: THE SOLUTION */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, margin: "-70px" }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 sm:p-8 rounded-2xl bg-navy-950 text-white relative overflow-hidden flex flex-col justify-between h-full shadow-xl"
            >
              <div>
                <span className="px-3 py-1 rounded bg-orange-500 text-white font-bold text-[10px] uppercase tracking-wider inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3" /> The Engineering Solution
                </span>
                <h4 className="text-xl sm:text-2xl font-black mt-4 mb-3 tracking-tight leading-snug">
                  CINORS Delivers Strong &amp; Durable Structures
                </h4>
                <p className="text-xs sm:text-sm text-navy-100/70 mb-6 leading-relaxed">
                  We unite structural calculation, blueprint-controlled fabrication, and safe on-site erection under single-point engineering accountability.
                </p>
                <div className="space-y-3.5">
                  {[
                    {
                      title: "IS 875 Wind & Cyclone Load Calculations",
                      desc: "Engineered to Indian Standard IS 875 wind velocity codes for inland and coastal Tamil Nadu zones.",
                    },
                    {
                      title: "Blueprint-Governed Steel Fabrication",
                      desc: "Steel section sizing, plate thicknesses, and weld details strictly inspected against engineering drawings.",
                    },
                    {
                      title: "All Specialized Roofing Materials",
                      desc: "Tensile PVDF fabric, PUF sandwich panels, UPVC sheets, Mangalore tiles, GI profiles & pergolas.",
                    },
                    {
                      title: "Engineered Drainage & Workmanship Support",
                      desc: "Calculated gutter slopes, UV-sealed fastener details, and direct engineering guidance during handover.",
                    },
                  ].map((sol, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-navy-900/90 border border-navy-800 shadow-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                      <div>
                        <h5 className="font-bold text-xs sm:text-sm text-white leading-tight">
                          {sol.title}
                        </h5>
                        <p className="text-[11px] text-navy-200/70 mt-0.5 leading-snug">{sol.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-7 pt-6 border-t border-navy-800 flex items-center justify-between gap-4 flex-wrap bg-navy-900/60 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-4 sm:p-5 rounded-b-2xl">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-400">
                  <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>The CINORS Standard:</span>
                </div>
                <span className="text-xs font-black text-white bg-orange-500 px-2.5 py-1 rounded shadow-xs">
                  Indian Standards (IS) Compliant
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PROCESS WORKFLOW PREVIEW */}
      <section id="process" className="py-16 sm:py-20 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
              4-Stage Workflow
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
              How We Deliver Your Project
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
            <p className="text-navy-900/60 mt-4 text-sm sm:text-base">
              A structured workflow from site engineering calculations to blueprint-governed fabrication, safe erection, and handover.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {processSteps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-50px" }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                whileHover={{ y: -6 }}
                className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between relative group hover:shadow-lg transition-all"
              >
                <div>
                  <span className="text-3xl font-black text-orange-500/20 group-hover:text-orange-500 transition-colors">
                    {step.step}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-navy-950 mt-3 mb-2 tracking-tight">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-navy-900/60 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/process/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-all shadow-lg shadow-orange-500/25"
            >
              See Our Detailed Process &amp; Timeline <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SHOWCASE HIGHLIGHTS */}
      <section id="showcase" className="py-16 sm:py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-6">
            <div>
              <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
                Engineered Projects
              </h2>
              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
                Roofing, Steel &amp; Architectural Showcase
              </h3>
              <p className="text-navy-900/60 mt-2 text-sm sm:text-base">
                Explore commercial tensile canopies, residential carports, industrial sheds, and specialized structural steel frameworks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["All", "Tensile", "Commercial", "Residential"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveShowcaseTag(tag)}
                  className={`px-4 py-2 rounded text-xs font-bold transition-all ${
                    activeShowcaseTag === tag
                      ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                      : "bg-slate-100 text-navy-900/70 hover:bg-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredShowcaseItems.slice(0, 3).map((item, index) => (
              <ShowcaseCardItem
                key={item.id}
                item={item}
                index={index}
                isAutoplayEnabled={isAutoplayEnabled}
                onOpenModal={handleOpenShowcaseModal}
                onInquire={(title) => triggerQuickWhatsApp(title)}
              />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/showcase/"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-navy-950 hover:bg-navy-900 text-white font-bold text-sm transition-all"
            >
              Explore All Projects In Full Portfolio <ArrowRight className="w-4 h-4 text-orange-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* ESTIMATE FORM SECTION */}
      <div id="get-quote">
        <EstimateFormSection onOpenConsultation={handleOpenConsultationModal} />
      </div>

      {/* REVIEWS PREVIEW */}
      <section id="reviews" className="py-16 sm:py-20 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
                Client Trust
              </h2>
              <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
                What Our Clients Say
              </h3>
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "3.5rem" }}
                viewport={{ once: false }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="h-1 bg-orange-500 mt-3"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleOpenReviewModal}
                className="px-4 py-2 bg-orange-500 text-white rounded text-xs font-bold hover:bg-orange-600 transition-all shadow-md shadow-orange-500/15 flex items-center gap-1.5"
              >
                <PenLine className="w-3.5 h-3.5" /> Write a Review
              </button>
              <Link
                href="/reviews/"
                className="px-4 py-2 border border-navy-200 text-navy-950 rounded text-xs font-bold hover:bg-white transition-all"
              >
                View All Reviews
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((review, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-50px" }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl bg-white border border-slate-200 flex flex-col justify-between shadow-xs hover:border-orange-500/30 transition-all"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-orange-500 fill-orange-500" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-navy-900/70 leading-relaxed mb-6 italic">
                    &quot;{review.comment}&quot;
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs sm:text-sm text-navy-950">{review.name}</h5>
                    <span className="text-[11px] text-navy-900/50 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-orange-500" /> {review.location}
                    </span>
                  </div>
                  <span className="text-[10px] text-navy-900/40 font-semibold">{review.date}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ PREVIEW */}
      <section id="faq" className="py-16 sm:py-20 bg-white relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-xs font-black uppercase text-orange-500 tracking-widest mb-3">
              Have Questions?
            </h2>
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-navy-950">
              Frequently Asked Questions
            </h3>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "4rem" }}
              viewport={{ once: false }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="h-1 bg-orange-500 mx-auto mt-4"
            />
          </div>

          <div className="space-y-4">
            {faqs.slice(0, 4).map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="border border-slate-200 rounded-lg overflow-hidden transition-all bg-white"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-sm sm:text-base text-navy-950 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  {faq.question}
                  <ChevronDown
                    className={`w-4 h-4 text-orange-500 transition-transform duration-300 ${
                      activeFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {activeFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-5 pb-5 text-xs sm:text-sm text-navy-900/70 border-t border-slate-100 pt-3 leading-relaxed"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/faq/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-navy-950 font-bold text-xs sm:text-sm transition-all"
            >
              Browse All FAQs &amp; Roofing Questions <ArrowRight className="w-4 h-4 text-orange-500" />
            </Link>
          </div>
        </div>
      </section>

      {/* GLOBAL FOOTER */}
      <Footer />

      {/* FLOATING WHATSAPP BUTTON */}
      <FloatingWhatsApp />

      {/* MODALS */}
      <ConsultationModal isOpen={isModalOpen} onClose={handleCloseConsultationModal} />
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={handleCloseReviewModal}
        onSubmitReview={handleAddReview}
      />
      <ShowcaseModal
        item={selectedShowcaseItem}
        activeGalleryImage={activeGalleryImage}
        showVideoPlayer={showVideoPlayer}
        onClose={handleCloseShowcaseModal}
        onSelectImage={setActiveGalleryImage}
        onToggleVideo={setShowVideoPlayer}
        onNextImage={handleNextShowcaseImage}
        onPrevImage={handlePrevShowcaseImage}
      />
    </div>
  );
}
