import React from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

export default function Navbar() {
  const { currentRoute, navigateTo, searchTerm, setSearchTerm } = useEbooks();

  const handleLibraryClick = () => {
    if (currentRoute !== '/') {
      navigateTo('/');
      setTimeout(() => {
        document.getElementById('library-shelf')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('library-shelf')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/90 backdrop-blur-lg border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Minimalist Editorial Brand */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="flex items-center gap-2.5 group flex-shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-amber-300 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4" strokeWidth={2.2} />
          </div>
          <div className="leading-none">
            <span className="font-serif-editorial font-bold text-xl tracking-tight text-[#0F172A]">
              RatuFresh
            </span>
            <span className="ml-1.5 font-mono-meta text-[9px] uppercase tracking-[0.18em] text-emerald-800 bg-emerald-100/80 px-1.5 py-0.5 rounded font-semibold">
              Free Library
            </span>
          </div>
        </a>

        {/* Clean US/UK Navigation Links (No Login / No Register!) */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-stone-600">
          <button
            onClick={handleLibraryClick}
            className={`hover:text-[#0F172A] transition cursor-pointer ${currentRoute === '/' ? 'text-[#0F172A] font-semibold' : ''}`}
          >
            eBooks
          </button>
          <button
            onClick={() => navigateTo('/about')}
            className={`hover:text-[#0F172A] transition cursor-pointer ${currentRoute === '/about' ? 'text-[#0F172A] font-semibold' : ''}`}
          >
            About
          </button>
          <button
            onClick={() => navigateTo('/contact')}
            className={`hover:text-[#0F172A] transition cursor-pointer ${currentRoute === '/contact' ? 'text-[#0F172A] font-semibold' : ''}`}
          >
            Contact
          </button>
        </nav>

        {/* Quick Search & Primary Browse CTA */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (currentRoute !== '/') navigateTo('/');
              }}
              placeholder="Search free PDFs..."
              className="pl-8 pr-7 py-1.5 w-44 focus:w-56 transition-all text-xs bg-white border border-stone-200 rounded-full text-slate-900 placeholder:text-stone-400 focus:outline-none focus:border-[#0F172A]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 text-stone-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            onClick={handleLibraryClick}
            className="px-4 py-2 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold tracking-wide transition cursor-pointer shadow-2xs"
          >
            Browse PDFs
          </button>
        </div>
      </div>
    </header>
  );
}
