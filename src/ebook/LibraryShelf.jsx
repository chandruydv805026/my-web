import React from 'react';
import { BookOpen, Download, Search, X } from 'lucide-react';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

const CATEGORY_THUMBS = {
  'All Editions': 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=120&auto=format&fit=crop&q=80',
  'Business & Strategy': 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=120&auto=format&fit=crop&q=80',
  'AI & Future Tech': 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
  'Productivity': 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=120&auto=format&fit=crop&q=80',
  'Wealth & Finance': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=120&auto=format&fit=crop&q=80',
  'Design & Craft': 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=120&auto=format&fit=crop&q=80',
  'Self-Mastery': 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=120&auto=format&fit=crop&q=80'
};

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
    <section id="library-shelf" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-18">
      
      {/* Section Heading & Mobile Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight">
            Free eBook &amp; PDF Library
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Tap any book below to verify your email via OTP and unlock your instant PDF download.
          </p>
        </div>

        {/* Mobile/Tablet Search Input */}
        <div className="relative w-full md:w-64 sm:hidden">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search free eBooks..."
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

      {/* Visual Category Filter Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 mb-8">
        {EBOOK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          const matchingBook = ebooks.find((b) => b.published !== false && b.category === cat && b.coverImage);
          const thumbSrc = cat === 'All Editions'
            ? CATEGORY_THUMBS['All Editions']
            : (matchingBook?.coverImage || CATEGORY_THUMBS[cat]);
          const count =
            cat === 'All Editions'
              ? ebooks.filter((b) => b.published !== false).length
              : ebooks.filter((b) => b.published !== false && b.category === cat).length;

          return (
            <button
              key={cat}
              onClick={() => selectCategory(cat)}
              className={`pl-1.5 pr-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400 hover:text-[#0F172A]'
              }`}
            >
              <img
                src={thumbSrc}
                alt={cat}
                loading="lazy"
                className={`w-6 h-6 rounded-full object-cover flex-shrink-0 ring-1 ${
                  active ? 'ring-amber-300' : 'ring-stone-200'
                }`}
              />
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-stone-200/90 h-80 animate-pulse p-6 flex flex-col justify-between">
              <div className="h-44 bg-stone-100 rounded-2xl" />
              <div className="space-y-2">
                <div className="h-4 bg-stone-100 rounded w-2/3" />
                <div className="h-3 bg-stone-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredEbooks.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-stone-200 space-y-3">
          <BookOpen className="w-9 h-9 text-stone-300 mx-auto" />
          <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A]">
            {ebooks.length === 0 ? 'No eBooks published yet' : 'No matching PDFs found'}
          </h3>
          {ebooks.length === 0 ? (
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Add your own original PDFs from the Admin Panel and they will appear here automatically.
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
        /* Clean Editorial White Cards Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredEbooks.map((book) => (
            <article
              key={book.id || book.slug}
              className="group bg-white rounded-3xl border border-stone-200/90 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-900/5 transition-all duration-300 flex flex-col overflow-hidden"
            >
              {/* Clean Cream Pedestal with Tactile 3D Book Cover */}
              <div
                onClick={() => openBookDetails(book)}
                className="relative bg-[#F5F2EB] px-6 pt-8 pb-7 flex items-center justify-center border-b border-stone-100 cursor-pointer"
              >
                <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-white border border-stone-200 font-mono-meta text-[10px] font-semibold text-emerald-800 uppercase tracking-wider">
                  Free PDF
                </span>
                <Book3DCover book={book} size="card" />
              </div>

              {/* Essential Info: Category Tag, Title, Short Description, Download Free PDF Button */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <span className="inline-block font-mono-meta text-[10px] uppercase tracking-[0.14em] text-amber-800 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full font-semibold">
                    {book.category}
                  </span>

                  <h3
                    onClick={() => openBookDetails(book)}
                    className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#0F172A] leading-snug group-hover:text-amber-900 transition cursor-pointer"
                  >
                    {book.title}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-stone-600 line-clamp-2 leading-relaxed">
                    {book.subtitle || book.description}
                  </p>
                </div>

                <button
                  onClick={() => openDownloadGate(book)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition cursor-pointer active:scale-95 shadow-xs"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download Free PDF</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
