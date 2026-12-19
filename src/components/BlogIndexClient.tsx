"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MessageSquare, Phone, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ConsultationModal from "@/components/ConsultationModal";
import { reportContactConversion, siteConfig } from "@/data/siteData";

export interface BlogCardData {
  slug: string;
  title: string;
  description: string;
  category: string;
  heroImage: string;
  heroAlt: string;
  heroWidth: number;
  heroHeight: number;
  formattedDate: string;
  date: string;
  readTime: string;
}

interface BlogIndexClientProps {
  posts: BlogCardData[];
}

export default function BlogIndexClient({ posts }: BlogIndexClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const indexUrl = "https://www.cinors.in/blog/";
  const defaultWhatsappUrl = siteConfig.getWhatsAppUrl(
    "Hi CINORS, I read your engineering blog and would like a free consultation for my roofing / steel structure project."
  );

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main>
        {/* HERO SECTION */}
        <section className="relative py-14 sm:py-20 bg-gradient-to-b from-navy-50/60 to-white border-b border-navy-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-widest mb-5">
              <BookOpen className="w-4 h-4 text-orange-500" />
              CINORS Engineering Blog
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-navy-950 tracking-tight leading-tight mb-5">
              Tensile Roofing and Steel Structure Guides
            </h1>
            <p className="text-base sm:text-lg text-navy-900/70 leading-relaxed max-w-2xl mx-auto">
              Practical advice from structural engineers, for homes, apartments and businesses in Chennai and Tamil Nadu.
            </p>
          </div>
        </section>

        {/* POST CARDS GRID */}
        <section className="py-12 sm:py-16 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs hover:border-orange-500/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    <Link href={`/blog/${post.slug}/`} className="block relative overflow-hidden bg-slate-100">
                      <Image
                        src={post.heroImage}
                        alt={post.heroAlt}
                        width={post.heroWidth}
                        height={post.heroHeight}
                        className="w-full h-52 sm:h-56 object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </Link>

                    <div className="p-5 sm:p-6">
                      <span className="inline-block px-3 py-1 rounded-full bg-orange-50 text-orange-600 border border-orange-200 text-[11px] font-bold uppercase tracking-wider mb-3">
                        {post.category}
                      </span>

                      <h2 className="text-lg sm:text-xl font-extrabold text-navy-950 tracking-tight leading-snug mb-3 group-hover:text-orange-600 transition-colors">
                        <Link href={`/blog/${post.slug}/`}>{post.title}</Link>
                      </h2>

                      <p className="text-sm text-navy-900/70 leading-relaxed mb-4">
                        {post.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-navy-900/55">
                    <div className="flex items-center gap-3 flex-wrap">
                      <time dateTime={post.date} className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-orange-500" />
                        {post.formattedDate}
                      </time>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                        {post.readTime}
                      </span>
                    </div>

                    <Link
                      href={`/blog/${post.slug}/`}
                      className="inline-flex items-center gap-1 font-bold text-orange-600 hover:text-orange-700 shrink-0"
                    >
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CTA BAND UNDER GRID */}
        <section className="py-12 sm:py-16 bg-navy-950 text-white border-t border-navy-900">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[11px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
              150+ Structures Engineered Across Tamil Nadu
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">
              Planning a Tensile Shed or Steel Structure?
            </h2>
            <p className="text-sm sm:text-base text-navy-200/70 max-w-2xl mx-auto mb-7">
              Send your bay dimensions and a photo of your site for an engineering review and cost estimate within 24 hours.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href={defaultWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => reportContactConversion("whatsapp", indexUrl)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-all shadow-lg shadow-orange-500/20"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp Site Details
              </a>

              <a
                href={`tel:+91${siteConfig.phone}`}
                onClick={() => reportContactConversion("phone", indexUrl)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm transition-all"
              >
                <Phone className="w-4 h-4 text-orange-400" />
                Call {siteConfig.formattedPhone}
              </a>

              <Link
                href="/get-quote/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white text-navy-950 hover:bg-slate-100 font-bold text-sm transition-all"
              >
                Get a free estimate
                <ArrowRight className="w-4 h-4 text-orange-500" />
              </Link>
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
