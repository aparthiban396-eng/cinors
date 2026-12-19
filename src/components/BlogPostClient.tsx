"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight, Clock, User } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ConsultationModal from "@/components/ConsultationModal";
import EstimateFormSection from "@/components/EstimateFormSection";
import BlogCtaBox from "@/components/BlogCtaBox";
import BlogFaqAccordion from "@/components/BlogFaqAccordion";
import { BlogBlocks } from "@/components/BlogMarkdownRenderer";
import type { MarkdownBlock } from "@/lib/blog";
import type { BlogFAQItem } from "@/types";
import type { BlogCardData } from "@/components/BlogIndexClient";

interface BlogPostClientProps {
  post: {
    slug: string;
    title: string;
    description: string;
    date: string;
    formattedDate: string;
    category: string;
    heroImage: string;
    heroAlt: string;
    heroWidth: number;
    heroHeight: number;
    readTime: string;
    whatsappText: string;
    faq: BlogFAQItem[];
  };
  canonicalUrl: string;
  beforeFirstCta: MarkdownBlock[];
  betweenCtas: MarkdownBlock[];
  afterSecondCta: MarkdownBlock[];
  relatedPosts: BlogCardData[];
}

export default function BlogPostClient({
  post,
  canonicalUrl,
  beforeFirstCta,
  betweenCtas,
  afterSecondCta,
  relatedPosts,
}: BlogPostClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-navy-950 font-sans selection:bg-orange-500 selection:text-white">
      <Navbar onOpenConsultation={() => setIsModalOpen(true)} />

      <main>
        <article className="py-8 sm:py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-navy-900/60 font-medium">
                <li>
                  <Link href="/" className="hover:text-orange-600 transition-colors">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-navy-900/40" />
                </li>
                <li>
                  <Link href="/blog/" className="hover:text-orange-600 transition-colors">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-navy-900/40" />
                </li>
                <li className="text-navy-950 font-semibold truncate max-w-[230px] sm:max-w-none" aria-current="page">
                  {post.title}
                </li>
              </ol>
            </nav>

            {/* Category Pill + H1 + Meta Line */}
            <header className="mb-8">
              <span className="inline-block px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 font-bold text-xs uppercase tracking-wider mb-4">
                {post.category}
              </span>

              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-navy-950 tracking-tight leading-[1.15] mb-4">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-navy-900/65 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 text-orange-500" />
                  By CINORS Engineering Team
                </span>
                <span aria-hidden="true" className="text-navy-900/30">
                  •
                </span>
                <time dateTime={post.date} className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  {post.formattedDate}
                </time>
                <span aria-hidden="true" className="text-navy-900/30">
                  •
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-500" />
                  {post.readTime}
                </span>
              </div>
            </header>

            {/* Hero Image (full width, rounded, priority/eager, width & height set) */}
            <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-md">
              <Image
                src={post.heroImage}
                alt={post.heroAlt}
                width={post.heroWidth}
                height={post.heroHeight}
                priority
                className="w-full h-auto object-cover"
              />
            </div>

            {/* First section of the post + First CTA box */}
            <div className="max-w-none">
              <BlogBlocks blocks={beforeFirstCta} />

              <BlogCtaBox
                whatsappText={post.whatsappText}
                sourcePageUrl={canonicalUrl}
                variant="light"
              />

              {/* Middle sections up to 3rd H2 */}
              {betweenCtas.length > 0 && <BlogBlocks blocks={betweenCtas} />}

              {/* Second CTA box in the middle of the post (after 3rd H2) */}
              {betweenCtas.length > 0 && (
                <BlogCtaBox
                  whatsappText={post.whatsappText}
                  sourcePageUrl={canonicalUrl}
                  variant="navy"
                />
              )}

              {/* Remaining post body */}
              {afterSecondCta.length > 0 && <BlogBlocks blocks={afterSecondCta} />}
            </div>

            {/* FAQ Accordion */}
            <BlogFaqAccordion items={post.faq} />
          </div>
        </article>

        {/* Final CTA + Reused Request Free Estimate Form */}
        <EstimateFormSection
          onOpenConsultation={() => setIsModalOpen(true)}
          sourcePageUrl={canonicalUrl}
        />

        {/* Related Posts (only rendered if non-empty) */}
        {relatedPosts.length > 0 && (
          <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8">
                <span className="text-xs font-black uppercase text-orange-500 tracking-widest block mb-2">
                  Continue Reading
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
                  Related Posts
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPosts.map((rel) => (
                  <article
                    key={rel.slug}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:border-orange-500/40 hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div>
                      <Link href={`/blog/${rel.slug}/`} className="block bg-slate-100">
                        <Image
                          src={rel.heroImage}
                          alt={rel.heroAlt}
                          width={rel.heroWidth}
                          height={rel.heroHeight}
                          className="w-full h-44 object-cover"
                        />
                      </Link>
                      <div className="p-5">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-200 text-[10px] font-bold uppercase tracking-wider mb-2">
                          {rel.category}
                        </span>
                        <h3 className="text-base font-bold text-navy-950 leading-snug mb-2">
                          <Link href={`/blog/${rel.slug}/`} className="hover:text-orange-600 transition-colors">
                            {rel.title}
                          </Link>
                        </h3>
                        <p className="text-xs text-navy-900/70 leading-relaxed">{rel.description}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-4 pt-2 flex items-center justify-between text-xs text-navy-900/55 border-t border-slate-100">
                      <span>{rel.formattedDate} • {rel.readTime}</span>
                      <Link
                        href={`/blog/${rel.slug}/`}
                        className="inline-flex items-center gap-1 font-bold text-orange-600 hover:text-orange-700"
                      >
                        Read <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <FloatingWhatsApp />
      <ConsultationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
