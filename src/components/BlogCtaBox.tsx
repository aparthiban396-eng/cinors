"use client";

import React from "react";
import Link from "next/link";
import { MessageSquare, Phone, ArrowRight } from "lucide-react";
import { reportContactConversion, siteConfig } from "@/data/siteData";

interface BlogCtaBoxProps {
  whatsappText: string;
  sourcePageUrl: string;
  variant?: "light" | "navy";
}

export default function BlogCtaBox({
  whatsappText,
  sourcePageUrl,
  variant = "light",
}: BlogCtaBoxProps) {
  const whatsappUrl = `https://wa.me/91${siteConfig.phone}?text=${encodeURIComponent(whatsappText)}`;

  const isNavy = variant === "navy";

  return (
    <aside
      className={`my-8 rounded-2xl p-5 sm:p-7 border ${
        isNavy
          ? "bg-navy-950 text-white border-navy-800 shadow-xl"
          : "bg-slate-50 text-navy-950 border-slate-200 shadow-xs"
      }`}
    >
      <div className="space-y-4">
        <p
          className={`text-sm sm:text-base font-bold leading-relaxed ${
            isNavy ? "text-white" : "text-navy-950"
          }`}
        >
          Planning a car parking shed? Send your bay size and a photo of the site. We reply within 24 hours.
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => reportContactConversion("whatsapp", sourcePageUrl)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-orange-500/20 active:scale-95"
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            WhatsApp Site Photo
          </a>

          <a
            href={`tel:+91${siteConfig.phone}`}
            onClick={() => reportContactConversion("phone", sourcePageUrl)}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-bold text-xs sm:text-sm border transition-all active:scale-95 ${
              isNavy
                ? "bg-white/10 hover:bg-white/15 text-white border-white/15"
                : "bg-white hover:bg-navy-50 text-navy-950 border-navy-200"
            }`}
          >
            <Phone className="w-4 h-4 text-orange-500 shrink-0" />
            Call {siteConfig.formattedPhone}
          </a>

          <Link
            href="/get-quote/"
            className={`inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-lg font-bold text-xs sm:text-sm transition-all ${
              isNavy
                ? "text-orange-400 hover:text-orange-300 border border-orange-500/30 hover:bg-orange-500/10"
                : "text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200"
            }`}
          >
            Get a free estimate
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
