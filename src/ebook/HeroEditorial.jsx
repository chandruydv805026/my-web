import React from 'react';
import { ArrowDown, BookOpen, CheckCircle2, Download, Sparkles, Star } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function HeroEditorial() {
  const {
    featuredBook,
    ebooks,
    setSelectedBook,
    setReaderBook,
    requestFreeDownload,
    totalDownloadsCount
  } = useEbooks();

  // Companion flank books behind hero spotlight
  const companionBooks = ebooks.filter((b) => (b.id || b.slug) !== (featuredBook?.id || featuredBook?.slug)).slice(0, 2);

  const scrollToShelf = () => {
    const el = document.getElementById('library-shelf');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-velvet text-white relative overflow-hidden border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Editorial Typography & Proof (7 cols) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7 text-center lg:text-left">
            
            {/* Global Reader Avatar Social Proof Pill */}
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 backdrop-blur-md">
              <div className="flex -space-x-2">
                {['DM', 'SL', 'HW', 'NB'].map((init, idx) => (
                  <span
                    key={idx}
                    className="w-5 h-5 rounded-full border border-[#070B14] flex items-center justify-center text-[8px] font-bold text-slate-950"
                    style={{
                      backgroundColor: ['#FCD34D', '#6EE7B7', '#93C5FD', '#FCA5A5'][idx]
                    }}
                  >
                    {init}
                  </span>
                ))}
              </div>
              <span className="font-mono-meta text-[10px] sm:text-[11px] text-amber-200 tracking-wide">
                Trusted by {totalDownloadsCount.toLocaleString('en-US')}+ global readers
              </span>
            </div>

            {/* Dramatic Serif Display Headline */}
            <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[64px] font-semibold text-white leading-[1.03] tracking-tight">
              World-Class Books.{' '}
              <span className="italic font-normal bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                Completely Free
              </span>{' '}
              to Download.
            </h1>

            {/* Crisp Subheading */}
            <p className="max-w-xl mx-auto lg:mx-0 text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
              An independent library of thoughtfully crafted playbooks on AI engineering, business leverage, deep attention, and clean wealth. Read seamlessly online or save DRM-free PDFs forever.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
              <button
                onClick={scrollToShelf}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-slate-950 text-sm font-bold tracking-wide shadow-xl shadow-amber-500/20 transition active:scale-95 cursor-pointer"
              >
                <span>Explore Free Library</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                onClick={() => setReaderBook(featuredBook)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-white/8 hover:bg-white/14 text-white border border-white/20 backdrop-blur-md text-sm font-semibold transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>Read Sample Chapter</span>
              </button>
            </div>

            {/* Key Free Promises */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Zero Paywalls ($0.00)
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Instant DRM-Free PDF
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Built-in Night Reader
              </span>
            </div>

            {/* Clean Architectural Stat Grid */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
              <div>
                <div className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white">
                  {ebooks.length} Books
                </div>
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-slate-400">
                  2026 Editions
                </div>
              </div>
              <div>
                <div className="font-serif-editorial text-2xl sm:text-3xl font-bold text-amber-300">
                  100% Free
                </div>
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-slate-400">
                  No Card Needed
                </div>
              </div>
              <div>
                <div className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white flex items-center justify-center lg:justify-start gap-1">
                  4.9 <Star className="w-4 h-4 fill-amber-400 text-amber-400 inline" />
                </div>
                <div className="font-mono-meta text-[10px] uppercase tracking-wider text-slate-400">
                  Global Rating
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Dramatic Floating 3D Trio Book Stage (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative py-6">
            
            {/* Warm Radial Glow Behind Books */}
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

            {/* Floating Stacked 3D Books */}
            <div className="relative flex items-center justify-center w-full min-h-[380px] sm:min-h-[430px]">
              
              {/* Left Companion Book (subtle depth) */}
              {companionBooks[0] && (
                <div className="hidden sm:block absolute -left-2 md:left-0 top-12 scale-75 opacity-60 hover:opacity-95 transition duration-500 -rotate-6 z-0">
                  <Book3DCover
                    book={companionBooks[0]}
                    size="card"
                    onClick={() => setSelectedBook(companionBooks[0])}
                  />
                </div>
              )}

              {/* Right Companion Book (subtle depth) */}
              {companionBooks[1] && (
                <div className="hidden sm:block absolute -right-2 md:right-0 top-14 scale-75 opacity-60 hover:opacity-95 transition duration-500 rotate-6 z-0">
                  <Book3DCover
                    book={companionBooks[1]}
                    size="card"
                    onClick={() => setSelectedBook(companionBooks[1])}
                  />
                </div>
              )}

              {/* Center Hero Spotlight Hardcover Book */}
              <div className="relative z-20 animate-float-slow flex flex-col items-center">
                <Book3DCover
                  book={featuredBook}
                  size="hero"
                  onClick={() => setSelectedBook(featuredBook)}
                />

                {/* Top Floating Badge */}
                <div className="absolute -top-4 -right-3 sm:-right-6 px-3 py-1.5 rounded-full bg-[#0F172A]/95 border border-amber-400/50 backdrop-blur-md shadow-xl flex items-center gap-1.5 z-30">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span className="font-mono-meta text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    #1 Featured Free
                  </span>
                </div>

                {/* Bottom Frosted Glass Quick Action Pill */}
                <div className="mt-5 flex items-center gap-2 p-1.5 pl-4 rounded-full bg-white/10 border border-white/20 backdrop-blur-xl shadow-2xl">
                  <div className="text-left pr-2">
                    <span className="font-mono-meta text-[10px] text-slate-300 block leading-none">
                      <span className="line-through opacity-60 mr-1.5">{featuredBook?.compareAtValue || '$29'}</span>
                      <strong className="text-emerald-300">FREE PDF</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => requestFreeDownload(featuredBook)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition cursor-pointer shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Now</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
