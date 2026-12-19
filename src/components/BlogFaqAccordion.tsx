"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { BlogFAQItem } from "@/types";

interface BlogFaqAccordionProps {
  items: BlogFAQItem[];
}

export default function BlogFaqAccordion({ items }: BlogFaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items || items.length === 0) return null;

  return (
    <section aria-labelledby="blog-faq-heading" className="my-12">
      <div className="mb-6">
        <span className="text-xs font-black uppercase text-orange-500 tracking-widest block mb-2">
          Frequently Asked Questions
        </span>
        <h2
          id="blog-faq-heading"
          className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight"
        >
          Common Questions Answered
        </h2>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:border-orange-500/40 transition-colors"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-navy-950 focus:outline-none cursor-pointer"
              >
                <span className="text-sm sm:text-base leading-snug">{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-orange-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-1 text-navy-900/75 text-xs sm:text-sm leading-relaxed border-t border-slate-100">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
