import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone, MessageSquare, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/data/siteData";

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-white pt-14 sm:pt-16 pb-10 border-t border-navy-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-navy-900">
          {/* BRAND */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-block relative h-10 w-44">
              <Image src="/images/cinors-logo.png" alt="CINORS Logo" fill className="object-contain brightness-0 invert" />
            </Link>
            <p className="text-xs text-navy-200/65 leading-relaxed max-w-sm">
              Structural engineering and roofing construction firm. Over 150+ structures engineered across Tamil Nadu. Bridging engineering calculations to blueprint-governed steel fabrication, on-site erection, and maintenance.
            </p>
            <div className="pt-2 flex items-center gap-3 text-xs text-orange-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Serving Key Hubs Across Tamil Nadu
            </div>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CINORS on Facebook"
                title="Facebook"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 hover:bg-orange-500 hover:border-orange-500 text-navy-200/80 hover:text-white transition-all flex items-center justify-center"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
                </svg>
              </a>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CINORS on Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 hover:bg-orange-500 hover:border-orange-500 text-navy-200/80 hover:text-white transition-all flex items-center justify-center"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href={siteConfig.getWhatsAppUrl("Hi CINORS, I would like to connect on WhatsApp Business regarding a roofing / steel structure project.")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with CINORS on WhatsApp Business"
                title="WhatsApp Business"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 hover:bg-orange-500 hover:border-orange-500 text-navy-200/80 hover:text-white transition-all flex items-center justify-center"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.248 8.477 3.517 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.59 2.028 14.108.977 11.983.977c-5.437 0-9.863 4.37-9.867 9.8a9.74 9.74 0 0 0 1.502 5.093l-1.015 3.7.83-.217 2.083-1.636z" />
                  <path d="M16.924 13.917c-.27-.135-1.597-.788-1.846-.878-.247-.09-.427-.135-.607.135-.18.27-.697.878-.854 1.058-.158.18-.315.202-.585.067-.27-.135-1.138-.419-2.167-1.338-.802-.715-1.343-1.6-1.5-1.871-.158-.27-.017-.417.118-.552.122-.122.27-.315.405-.472.135-.158.18-.27.27-.45.09-.18.045-.337-.022-.472-.068-.135-.608-1.464-.833-2.005-.22-.527-.44-.457-.607-.465-.158-.007-.338-.007-.518-.007-.18 0-.472.067-.72.337-.247.27-.945.923-.945 2.25s.967 2.61 1.102 2.79c.135.18 1.902 2.904 4.609 4.073.644.278 1.147.444 1.539.569.648.206 1.238.177 1.704.107.52-.078 1.597-.652 1.821-1.282.225-.63.225-1.17.158-1.282-.068-.113-.248-.18-.518-.315z" />
                </svg>
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div className="md:col-span-2 space-y-3">
            <h5 className="font-extrabold text-sm uppercase tracking-wider text-orange-500">Navigation</h5>
            <ul className="space-y-2 text-xs text-navy-200/65">
              <li><Link href="/" className="hover:text-orange-400 transition-colors">Home</Link></li>
              <li><Link href="/services/" className="hover:text-orange-400 transition-colors">Services</Link></li>
              <li><Link href="/why-us/" className="hover:text-orange-400 transition-colors">Why Choose Us</Link></li>
              <li><Link href="/process/" className="hover:text-orange-400 transition-colors">Engineering Process</Link></li>
              <li><Link href="/showcase/" className="hover:text-orange-400 transition-colors">Design Showcase</Link></li>
              <li><Link href="/get-quote/" className="hover:text-orange-400 transition-colors">Get Free Quote</Link></li>
              <li><Link href="/reviews/" className="hover:text-orange-400 transition-colors">Client Reviews</Link></li>
              <li><Link href="/faq/" className="hover:text-orange-400 transition-colors">Frequently Asked</Link></li>
              <li><Link href="/blog/" className="hover:text-orange-400 transition-colors">Blog</Link></li>
            </ul>
          </div>

          {/* SERVICES */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="font-extrabold text-sm uppercase tracking-wider text-orange-500">Core Services</h5>
            <ul className="space-y-2 text-xs text-navy-200/65">
              <li><Link href="/services/#tensile" className="hover:text-orange-400 transition-colors">Tensile Roofing &amp; Canopies</Link></li>
              <li><Link href="/services/#warehouses" className="hover:text-orange-400 transition-colors">Steel Warehouses &amp; PEB Sheds</Link></li>
              <li><Link href="/services/#all-weather" className="hover:text-orange-400 transition-colors">PUF &amp; UPVC Insulated Roofing</Link></li>
              <li><Link href="/services/#all-weather" className="hover:text-orange-400 transition-colors">Mangalore Tile &amp; Shingles Roofing</Link></li>
              <li><Link href="/services/#pergolas" className="hover:text-orange-400 transition-colors">Terracotta Pergolas &amp; Patio Roofs</Link></li>
              <li><Link href="/services/#fabrication" className="hover:text-orange-400 transition-colors">Structural Fabrication &amp; Erection</Link></li>
              <li><Link href="/services/#maintenance" className="hover:text-orange-400 transition-colors">Roof Maintenance &amp; Leak Repairs</Link></li>
            </ul>
          </div>

          {/* CONTACT */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="font-extrabold text-sm uppercase tracking-wider text-orange-500">Contact Details</h5>
            <ul className="space-y-3 text-xs text-navy-200/65">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Call Us: <a href={`tel:+91${siteConfig.phone}`} className="hover:text-white transition-colors">{siteConfig.formattedPhone}</a></span>
              </li>
              <li className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-orange-500 shrink-0" />
                <span>WhatsApp: <a href={siteConfig.getWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">{siteConfig.formattedPhone}</a></span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-500 shrink-0" />
                <span>Email: <a href={`mailto:${siteConfig.email}`} className="hover:text-white transition-colors">{siteConfig.email}</a></span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                <span>{siteConfig.office}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-navy-200/40 font-semibold">
          <p>&copy; {new Date().getFullYear()} CINORS. All Rights Reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <span className="text-orange-500/70">Engineering-Led Steel &amp; Roofing Firm</span>
            <span>•</span>
            <Link href="/privacy-policy/" className="hover:text-white transition-colors">Privacy Policy</Link>
            <span>•</span>
            <Link href="/terms/" className="hover:text-white transition-colors">Terms</Link>
            <span>•</span>
            <Link href="/faq/" className="hover:text-white transition-colors">FAQ</Link>
            <span>•</span>
            <Link href="/get-quote/" className="hover:text-white transition-colors">Free Estimate</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
