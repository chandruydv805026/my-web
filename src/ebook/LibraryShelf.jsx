import React from 'react';
import { ArrowUpRight, BookOpen, Search, ShoppingBag, X } from 'lucide-react';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function LibraryShelf() {
  const {
    ebooks,
    filteredEbooks,
    loading,
    selectedCategory,
    selectCategory,
    searchTerm,
    setSearchTerm,
    openBookDetails,
    openDownloadGate
  } = useEbooks();

  return (
    <section id="library-shelf" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      
      {/* Section Heading & Mobile Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight">
            Digital eBook &amp; PDF Store
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Click any book to read details or tap Buy Now for instant checkout.
          </p>
        </div>

        {/* Mobile/Tablet Search Input */}
        <div className="relative w-full md:w-64 sm:hidden">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search eBooks..."
            className="w-full pl-10 pr-8 py-2.5 text-xs bg-white border border-stone-300 rounded-full text-slate-900 placeholder:text-stone-400 focus:outline-none focus:border-[#0F172A]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Fast Minimalist Category Filter Pills (No external image overhead) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-7">
        {EBOOK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          const count =
            cat === 'All Editions'
              ? ebooks.filter((b) => b.published !== false).length
              : ebooks.filter((b) => b.published !== false && b.category === cat).length;

          return (
            <button
              key={cat}
              onClick={() => selectCategory(cat)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400 hover:text-[#0F172A]'
              }`}
            >
              <span>{cat}</span>
              <span className={`font-mono-meta text-[10px] ${active ? 'text-amber-300' : 'text-stone-400'}`}>
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading / Empty / Books Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-stone-200 h-80 animate-pulse p-6 flex flex-col justify-between">
              <div className="h-44 bg-stone-100 rounded-xl" />
              <div className="space-y-2">
                <div className="h-4 bg-stone-100 rounded w-2/3" />
                <div className="h-3 bg-stone-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredEbooks.length === 0 ? (
        <div className="text-center py-14 px-4 bg-white rounded-2xl border border-stone-200 space-y-3">
          <BookOpen className="w-8 h-8 text-stone-300 mx-auto" />
          <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A]">
            {ebooks.length === 0 ? 'No eBooks published yet' : 'No matching eBooks found'}
          </h3>
          {ebooks.length === 0 ? (
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Add your digital books from the Admin Panel and they will appear here automatically.
            </p>
          ) : (
            <button
              onClick={() => {
                selectCategory('All Editions');
                setSearchTerm('');
              }}
              className="px-5 py-2 rounded-full bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
            >
              Show All Editions
            </button>
          )}
        </div>
      ) : (
        /* Clean White Editorial Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEbooks.map((book) => {
            const buyLabel = book.price ? `Buy Now — ${book.price}` : 'Buy Now';
            return (
              <article
                key={book.id || book.slug}
                className="group bg-white rounded-2xl border border-stone-200/90 hover:border-stone-300 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden"
              >
                {/* Clean Neutral Cover Stage */}
                <div
                  onClick={() => openBookDetails(book)}
                  className="relative bg-[#F5F2EB] px-6 pt-7 pb-6 flex items-center justify-center border-b border-stone-100 cursor-pointer"
                >
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-[11px] font-bold text-[#0F172A]">
                    {book.price ? (
                      <>
                        {book.compareAtValue && (
                          <span className="text-stone-400 line-through font-normal mr-1">
                            {book.compareAtValue}
                          </span>
                        )}
                        {book.price}
                      </>
                    ) : (
                      'Digital PDF'
                    )}
                  </span>
                  <Book3DCover book={book} size="card" />
                </div>

                {/* Essential Card Info & Buy Now CTA */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="inline-block font-mono-meta text-[10px] uppercase tracking-[0.12em] text-amber-800 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full font-semibold">
                      {book.category}
                    </span>

                    <h3
                      onClick={() => openBookDetails(book)}
                      className="font-serif-editorial text-xl font-semibold text-[#0F172A] leading-snug group-hover:text-amber-900 transition cursor-pointer"
                    >
                      {book.title}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {book.subtitle || book.description}
                    </p>
                  </div>

                  {book.buyUrl ? (
                    <a
                      href={book.buyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4 text-amber-300" />
                      <span>{buyLabel}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-80" />
                    </a>
                  ) : (
                    <button
                      onClick={() => (book.isFree ? openDownloadGate(book) : openBookDetails(book))}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4 text-amber-300" />
                      <span>{book.price ? `Buy Now — ${book.price}` : 'View Details'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
