import React from 'react';
import { BookOpen, Bookmark, Globe, Lock, Search, Sparkles } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

export default function Navbar() {
  const {
    savedBooks,
    setIsShelfOpen,
    featuredBook,
    setSelectedBook,
    searchTerm,
    setSearchTerm,
    navigateAdmin
  } = useEbooks();

  const handleScrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Slim Global Announcement Ribbon */}
      <div className="bg-[#050811] text-stone-300 border-b border-white/10 py-1.5 px-4 text-center">
        <p className="font-mono-meta text-[10px] sm:text-[11px] tracking-[0.14em] uppercase flex items-center justify-center gap-2">
          <Globe className="w-3 h-3 text-amber-400 flex-shrink-0" />
          <span className="truncate">
            Global Open Access &bull; Every 2026 Digital Book is <strong className="text-amber-300">100% Free ($0.00)</strong> &bull; Instant DRM-Free PDF
          </span>
        </p>
      </div>

      {/* Main Frosted Glass Navigation Bar */}
      <header className="w-full bg-[#070B14]/90 backdrop-blur-xl border-b border-white/10 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 group flex-shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="w-[18px] h-[18px]" strokeWidth={2.2} />
            </div>
            <div className="leading-none">
              <div className="flex items-baseline gap-1.5">
                <span className="font-serif-editorial font-bold text-xl sm:text-2xl tracking-tight text-white">
                  RatuFresh
                </span>
                <span className="font-mono-meta text-[9px] font-bold uppercase tracking-[0.22em] text-amber-300 bg-amber-400/15 border border-amber-400/30 px-1.5 py-0.5 rounded">
                  Press
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-400 tracking-wide mt-0.5">
                Independent Global Library
              </span>
            </div>
          </a>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-300">
            <button
              onClick={() => handleScrollTo('library-shelf')}
              className="hover:text-white transition cursor-pointer"
            >
              Free Library
            </button>
            <button
              onClick={() => handleScrollTo('global-praise')}
              className="hover:text-white transition cursor-pointer"
            >
              Reader Praise
            </button>
            <button
              onClick={() => handleScrollTo('why-free')}
              className="hover:text-white transition cursor-pointer"
            >
              Why Free?
            </button>
            <button
              onClick={() => setSelectedBook(featuredBook)}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Editor’s Pick</span>
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Box */}
            <div className="hidden lg:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  handleScrollTo('library-shelf');
                }}
                placeholder="Search editions..."
                className="pl-8 pr-3 py-1.5 w-44 focus:w-56 transition-all text-xs bg-white/10 border border-white/15 rounded-full text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300/60"
              />
            </div>

            {/* Saved Shelf Drawer Button */}
            <button
              onClick={() => setIsShelfOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition cursor-pointer"
              title="Saved Reading Shelf"
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Shelf</span>
              {savedBooks.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-mono-meta text-[10px] font-bold">
                  {savedBooks.length}
                </span>
              )}
            </button>

            {/* Primary Pill CTA */}
            <button
              onClick={() => handleScrollTo('library-shelf')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-slate-950 text-xs font-bold tracking-wide transition shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95"
            >
              <span>Browse Free</span>
            </button>

            {/* Creator Studio */}
            <button
              onClick={navigateAdmin}
              title="Creator Studio (/admin)"
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
