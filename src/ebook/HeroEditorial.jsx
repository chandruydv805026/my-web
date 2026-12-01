import React from 'react';
import { ArrowDown, ArrowUpRight, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function HeroEditorial() {
  const { featuredBook, openBookDetails, openDownloadGate, ebooks, loading } = useEbooks();
  const publishedCount = ebooks.filter((b) => b.published !== false).length;

  const scrollToShelf = () => {
    document.getElementById('library-shelf')?.scrollIntoView({ behavior: 'smooth' });
  };

  const renderPrimaryCta = (book, fullWidth = true) => {
    if (!book) return null;
    const label = book.price ? `Buy Now — ${book.price}` : 'Buy Now';
    if (book.buyUrl) {
      return (
        <a
          href={book.buyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${
            fullWidth ? 'w-full' : 'w-full sm:w-auto px-6'
          } inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition active:scale-95`}
        >
          <ShoppingBag className="w-4 h-4 text-amber-300" />
          <span>{label}</span>
          <ArrowUpRight className="w-4 h-4 opacity-80" />
        </a>
      );
    }
    return (
      <button
        onClick={() => (book.isFree ? openDownloadGate(book) : openBookDetails(book))}
        className={`${
          fullWidth ? 'w-full' : 'w-full sm:w-auto px-6'
        } inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer active:scale-95`}
      >
        <ShoppingBag className="w-4 h-4 text-amber-300" />
        <span>{book.price ? `Buy Now — ${book.price}` : 'View Edition'}</span>
      </button>
    );
  };

  return (
    <section className="hero-cream border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <span className="inline-block font-mono-meta text-[10px] uppercase tracking-[0.18em] text-amber-800 bg-white border border-stone-200 px-3 py-1 rounded-full font-semibold">
              Curated Visual eBooks &amp; Printable PDFs
            </span>

            <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#0F172A] leading-[1.08] tracking-tight">
              Practical Playbooks &amp;{' '}
              <span className="italic font-normal text-amber-800">
                Visual eBooks.
              </span>
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-sm sm:text-base text-stone-600 leading-relaxed">
              Explore illustrated digital guides and printable PDFs crafted for everyday clarity, wellness, and mastery. Instant access via verified checkout.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                onClick={scrollToShelf}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition active:scale-95 cursor-pointer"
              >
                <span>{publishedCount > 0 ? `Browse ${publishedCount} eBooks` : 'Explore Store'}</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              {featuredBook && featuredBook.buyUrl && (
                <a
                  href={featuredBook.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-stone-100 text-[#0F172A] border border-stone-300 text-sm font-semibold transition"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-700" />
                  <span>{featuredBook.price ? `Buy Featured — ${featuredBook.price}` : 'Buy Featured'}</span>
                </a>
              )}
            </div>

            {/* Clean Trust Signals */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-stone-600 pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> High-Res Printable PDFs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Instant Digital Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Verified Secure Checkout
              </span>
            </div>
          </div>

          {/* Right Clean Showcase Card */}
          <div className="lg:col-span-5 flex justify-center">
            {loading ? (
              <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 p-7 h-80 animate-pulse flex flex-col items-center justify-center">
                <div className="w-40 h-52 bg-stone-100 rounded-xl" />
                <div className="w-40 h-4 bg-stone-100 rounded mt-4" />
              </div>
            ) : featuredBook ? (
              <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200/90 p-6 shadow-sm flex flex-col items-center text-center">
                <div className="w-full flex items-center justify-between mb-4">
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full font-semibold">
                    Featured Edition
                  </span>
                  {featuredBook.price && (
                    <span className="text-sm font-bold text-[#0F172A]">
                      {featuredBook.compareAtValue && (
                        <span className="text-xs text-stone-400 line-through mr-1.5 font-normal">
                          {featuredBook.compareAtValue}
                        </span>
                      )}
                      {featuredBook.price}
                    </span>
                  )}
                </div>

                <Book3DCover
                  book={featuredBook}
                  size="modal"
                  onClick={() => openBookDetails(featuredBook)}
                />

                <div className="mt-5 space-y-1">
                  <h2 className="font-serif-editorial text-xl font-semibold text-[#0F172A] leading-snug">
                    {featuredBook.title}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {featuredBook.pageCount || 96} Pages &bull; Printable PDF
                  </p>
                </div>

                <div className="mt-4 w-full">
                  {renderPrimaryCta(featuredBook, true)}
                </div>
              </div>
            ) : (
              <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 p-8 flex flex-col items-center text-center space-y-2.5">
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full font-semibold">
                  RatuFresh Press
                </span>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                  New Visual eBooks Coming Soon
                </h2>
                <p className="text-xs text-stone-500 leading-relaxed">
                  Curated printable PDF editions are being prepared. Check back shortly.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
