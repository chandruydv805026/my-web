import React from 'react';
import { ArrowDown, CheckCircle2, Download, Sparkles } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function HeroEditorial() {
  const { featuredBook, openBookDetails, openDownloadGate, ebooks, loading } = useEbooks();
  const publishedCount = ebooks.filter((b) => b.published !== false).length;

  const scrollToShelf = () => {
    document.getElementById('library-shelf')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero-cream border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-16 sm:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6 text-center lg:text-left">
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-mono-meta text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-stone-700 font-semibold">
                Curated Visual eBooks &amp; Printable PDFs
              </span>
            </div>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#0F172A] leading-[1.06] tracking-tight">
              Practical Ideas,{' '}
              <span className="italic font-normal text-amber-800">
                Free to Download
              </span>{' '}
              in Seconds.
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-stone-600 leading-relaxed">
              Explore concise, beautifully formatted digital books and printable guides on productivity, AI systems, modern strategy, and calm wealth. No account or password needed—just verify your email to unlock instant PDF access.
            </p>

            {/* Primary CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                onClick={scrollToShelf}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold shadow-md transition active:scale-95 cursor-pointer"
              >
                <span>{publishedCount > 0 ? `Browse ${publishedCount} Free eBooks` : 'Explore Free Library'}</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              {featuredBook && (
                <button
                  onClick={() => openDownloadGate(featuredBook)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-stone-100 text-[#0F172A] border border-stone-300 text-sm font-semibold transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>Get Featured PDF</span>
                </button>
              )}
            </div>

            {/* Clean Trust Signals */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-stone-600 pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> 100% Free PDFs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> No Password Required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Instant Email Delivery
              </span>
            </div>
          </div>

          {/* Right Bright Cream Showcase Card */}
          <div className="lg:col-span-5 flex justify-center">
            {loading ? (
              <div className="w-full max-w-sm bg-white rounded-[28px] border border-stone-200/90 p-7 shadow-xl shadow-stone-900/5 h-80 animate-pulse flex flex-col items-center justify-center">
                <div className="w-32 h-44 bg-stone-100 rounded-xl" />
                <div className="w-40 h-4 bg-stone-100 rounded mt-5" />
              </div>
            ) : featuredBook ? (
              <div className="w-full max-w-sm bg-white rounded-[28px] border border-stone-200/90 p-7 shadow-xl shadow-stone-900/5 flex flex-col items-center text-center">
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full font-semibold mb-5">
                  Featured Free Edition
                </span>

                <Book3DCover
                  book={featuredBook}
                  size="modal"
                  onClick={() => openBookDetails(featuredBook)}
                />

                <div className="mt-6 space-y-1.5">
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#0F172A]">
                    {featuredBook?.title}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {featuredBook?.pageCount || 96} Pages &bull; Instant Printable PDF
                  </p>
                </div>

                <button
                  onClick={() => openDownloadGate(featuredBook)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer active:scale-95"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Download Free PDF</span>
                </button>
              </div>
            ) : (
              <div className="w-full max-w-sm bg-white rounded-[28px] border border-stone-200/90 p-8 shadow-xl shadow-stone-900/5 flex flex-col items-center text-center space-y-3">
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full font-semibold">
                  RatuFresh Press
                </span>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                  New Visual eBooks Coming Soon
                </h2>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Curated printable PDF editions are being prepared. Check back shortly for free instant downloads.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
