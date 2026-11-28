import React from 'react';
import { BookOpen } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

export default function Footer() {
  const { navigateTo } = useEbooks();

  return (
    <footer className="bg-white border-t border-stone-200/90 py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-stone-100">
          
          {/* Brand */}
          <div className="flex items-center gap-2.5 text-center md:text-left">
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-amber-300 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <span className="font-serif-editorial text-lg font-bold text-[#0F172A] block leading-none">
                RatuFresh Press
              </span>
              <span className="text-[11px] text-stone-500">
                Free Visual eBooks &amp; Printable PDFs &bull; ratufresh.me
              </span>
            </div>
          </div>

          {/* Required Trust & AdSense-Ready Pages */}
          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-stone-600">
            <button onClick={() => navigateTo('/about')} className="hover:text-[#0F172A] transition cursor-pointer">
              About
            </button>
            <button onClick={() => navigateTo('/contact')} className="hover:text-[#0F172A] transition cursor-pointer">
              Contact
            </button>
            <button onClick={() => navigateTo('/privacy-policy')} className="hover:text-[#0F172A] transition cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={() => navigateTo('/terms')} className="hover:text-[#0F172A] transition cursor-pointer">
              Terms
            </button>
            <button onClick={() => navigateTo('/admin')} className="text-stone-400 hover:text-[#0F172A] transition cursor-pointer">
              Admin
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-stone-400 font-mono-meta">
          <span>&copy; {new Date().getFullYear()} RatuFresh Press. All Rights Reserved.</span>
          <span>Safe Email OTP Verification &bull; Instant Printable PDFs</span>
        </div>
      </div>
    </footer>
  );
}
