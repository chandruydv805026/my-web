import React from 'react';
import { BookOpen, Globe } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';

export default function Footer() {
  const { setSelectedCategory, navigateAdmin } = useEbooks();

  const jumpToCategory = (cat) => {
    setSelectedCategory(cat);
    const el = document.getElementById('library-shelf');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-stone-200/90 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-stone-100">
          
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#FDE68A] flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-serif-editorial text-xl font-bold text-[#0F172A]">
                RatuFresh <span className="text-amber-700 font-normal italic">Press</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-500 max-w-sm leading-relaxed">
              An independent global digital library publishing concise, high-craft free playbooks and books for curious builders, learners, and thinkers worldwide.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-meta text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              <Globe className="w-3 h-3" />
              <span>ratufresh.me &bull; Open Global Access</span>
            </div>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Collections
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-stone-600">
              {EBOOK_CATEGORIES.slice(1).map((cat) => (
                <button
                  key={cat}
                  onClick={() => jumpToCategory(cat)}
                  className="text-left hover:text-[#0F172A] transition cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Info Column */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
              Editorial
            </h4>
            <ul className="space-y-2 text-xs text-stone-600">
              <li>
                <a href="#why-free" className="hover:text-[#0F172A] transition">
                  Open Press Philosophy
                </a>
              </li>
              <li>
                <a href="#newsletter-section" className="hover:text-[#0F172A] transition">
                  Sunday Dispatch Newsletter
                </a>
              </li>
              <li>
                <button onClick={navigateAdmin} className="hover:text-[#0F172A] transition cursor-pointer">
                  Author &amp; Publisher Studio
                </button>
              </li>
            </ul>
          </div>

        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-stone-400 font-mono-meta">
          <span>&copy; {new Date().getFullYear()} RatuFresh Press. All free editions DRM-free.</span>
          <span>Designed with quiet craft for readers worldwide.</span>
        </div>
      </div>
    </footer>
  );
}
