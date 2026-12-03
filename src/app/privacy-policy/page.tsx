"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ConsultationModal from "@/components/ConsultationModal";
import { siteConfig } from "@/data/siteData";

export default function PrivacyPolicyPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main className="py-16 sm:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <span className="text-xs font-black uppercase text-orange-500 tracking-widest block mb-2">
              Legal &amp; Data Protection
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-navy-950 tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-navy-900/50 mt-2">
              Last Updated: December 2026 • Applies to www.cinors.in
            </p>
          </div>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">1. Information We Collect</h2>
            <p>
              When you submit a project estimate, free consultation request, or review form on{" "}
              <strong>www.cinors.in</strong>, we collect only the details you voluntarily provide:
              your name, phone number, optional email address, site or city location, approximate structure
              dimensions, requested roofing or structural service, and project stage.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">2. How We Use Your Information</h2>
            <p>We use your submitted details strictly to:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Evaluate your site span, wind-load requirements, and structural engineering needs.</li>
              <li>Prepare and communicate a project quotation or schedule a site discussion.</li>
              <li>Respond to direct phone, email, or WhatsApp Business inquiries initiated by you.</li>
            </ul>
            <p>
              Form submissions are transmitted securely via Web3Forms to our official inbox (
              <a href={`mailto:${siteConfig.email}`} className="text-orange-600 underline font-semibold">
                {siteConfig.email}
              </a>
              ). We never sell, rent, or trade your personal contact details to third-party brokers or marketing lists.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">3. Third-Party Links &amp; Analytics</h2>
            <p>
              Our website includes external links to WhatsApp Business, Facebook, and Instagram so you can
              contact or follow CINORS directly. When you click those links, your interaction is governed by
              the respective platform&apos;s privacy policy. Standard web hosting logs (such as Vercel edge logs)
              may record anonymized technical request metadata for security and performance monitoring.
            </p>
          </section>

          <section className="space-y-3 text-sm text-navy-900/75 leading-relaxed">
            <h2 className="text-lg font-bold text-navy-950">4. Data Retention &amp; Your Rights</h2>
            <p>
              We retain inquiry details only as long as needed to respond to your request or support an active
              project. You may request access to, correction of, or deletion of your inquiry data at any time
              by contacting us at{" "}
              <a href={`mailto:${siteConfig.email}`} className="text-orange-600 underline font-semibold">
                {siteConfig.email}
              </a>{" "}
              or calling{" "}
              <a href={`tel:+91${siteConfig.phone}`} className="text-orange-600 underline font-semibold">
                {siteConfig.formattedPhone}
              </a>
              .
            </p>
          </section>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-4 text-xs font-bold">
            <Link href="/get-quote/" className="text-orange-600 hover:underline">
              Request Free Estimate →
            </Link>
            <Link href="/terms/" className="text-navy-900/70 hover:text-navy-950 hover:underline">
              Terms of Service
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
