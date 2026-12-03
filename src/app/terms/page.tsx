"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ConsultationModal from "@/components/ConsultationModal";
import { siteConfig } from "@/data/siteData";

export default function TermsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main className="py-16 sm:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-xs font-black uppercase text-orange-500 tracking-widest block mb-2">
              Terms &amp; Scope Clarity
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs text-navy-900/50 mt-2">
              Last Updated: December 2026 • Applies to www.cinors.in
            </p>
          </div>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">1. Website Estimates &amp; Consultations</h2>
            <p>
              Preliminary project discussions, feasibility reviews, and cost estimates provided through{" "}
              <strong>www.cinors.in</strong> are non-binding until formal site verification, final span
              measurements, soil/foundation conditions, and a written project work order or engineering agreement
              are confirmed.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">2. Portfolio &amp; Project Attribution</h2>
            <p>
              Projects presented in our Showcase reflect structural analysis, form-finding, wind-load calculations
              (IS 875 / IS 800), and 3D engineering designs produced by our engineering team. Where past physical
              structures were built by third-party builders or client fabrication contractors using our drawings,
              our listed scope clearly identifies structural engineering design and modeling.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">3. Intellectual Property</h2>
            <p>
              All structural calculations, CAD/3D drawings, tensile patterning files, and custom website media
              remain the intellectual property of CINORS unless expressly transferred under a written project
              contract. Unauthorized reproduction or commercial distribution of our engineering drawings is prohibited.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">4. Contact Information</h2>
            <p>
              For clarification on project scope, commercial tenders, or engineering terms, reach us at{" "}
              <a href={`mailto:${siteConfig.email}`} className="text-orange-600 underline font-semibold">
                {siteConfig.email}
              </a>{" "}
              or{" "}
              <a href={`tel:+91${siteConfig.phone}`} className="text-orange-600 underline font-semibold">
                {siteConfig.formattedPhone}
              </a>
              .
            </p>
          </section>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-bold">
            <Link href="/privacy-policy/" className="text-orange-600 hover:underline">
              Privacy Policy →
            </Link>
            <Link href="/get-quote/" className="text-navy-900/70 hover:text-navy-950 hover:underline">
              Request Project Quote
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <FloatingWhatsApp />
      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
