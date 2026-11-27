import React from 'react';
import { Bookmark, BookOpen, Download, Search, Sparkles, Star, X } from 'lucide-react';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

const STUDIO_SPOTLIGHTS = {
  'Business & Strategy': 'from-amber-50 via-stone-100 to-amber-100/60',
  'AI & Future Tech': 'from-sky-50 via-indigo-50/70 to-blue-100/50',
  'Productivity': 'from-emerald-50 via-teal-50/60 to-stone-100',
  'Wealth & Finance': 'from-amber-100/60 via-orange-50/70 to-stone-100',
  'Design & Craft': 'from-violet-50 via-purple-50/70 to-stone-100',
  'Self-Mastery': 'from-rose-50 via-amber-50/60 to-stone-100'
};

export default function LibraryShelf() {
  const {
    ebooks,
    filteredEbooks,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    setSelectedBook,
    setReaderBook,
    requestFreeDownload,
    toggleSaveBook,
    isBookSaved
  } = useEbooks();

  return (
    <section id="library-shelf" className="bg-[#FAF9F6] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      
      {/* Section Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-stone-200/90">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100/70 text-amber-900 font-mono-meta text-[10px] uppercase tracking-[0.2em] font-bold">
            <Sparkles className="w-3 h-3 text-amber-700" />
            <span>Curated Free Catalog</span>
          </div>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#0F172A] tracking-tight">
            The Free Digital Vault
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Every volume includes rich sample chapters in our web reader and a clean, DRM-free PDF ready for any device.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search titles, authors..."
              className="w-full pl-10 pr-8 py-2.5 text-xs bg-white border border-stone-300 rounded-full text-slate-900 placeholder:text-stone-400 focus:outline-none focus:border-[#0F172A] shadow-2xs transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 text-xs font-semibold bg-white border border-stone-300 rounded-full text-slate-800 focus:outline-none focus:border-[#0F172A] shadow-2xs cursor-pointer"
          >
            <option value="popular">Sort: Most Downloaded</option>
            <option value="newest">Sort: Latest Releases</option>
            <option value="quickest">Sort: Quickest Reads</option>
          </select>
        </div>
      </div>

      {/* Category Filter Pills with Live Counts */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-10">
        {EBOOK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          const count =
            cat === 'All Editions'
              ? ebooks.filter((b) => b.published !== false).length
              : ebooks.filter((b) => b.published !== false && b.category === cat).length;

          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white shadow-md shadow-slate-900/10'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400 hover:text-[#0F172A]'
              }`}
            >
              <span>{cat}</span>
              <span
                className={`text-[10px] font-mono-meta px-1.5 py-0.2 rounded-full ${
                  active ? 'bg-white/20 text-amber-200' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Search Result State */}
      {filteredEbooks.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-stone-200/90 space-y-3">
          <BookOpen className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
            No matching editions found
          </h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Try another search keyword or browse all curated editions.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All Editions');
              setSearchTerm('');
            }}
            className="mt-2 px-5 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
          >
            Show All Books
          </button>
        </div>
      ) : (
        /* 3-Column Studio Gallery Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEbooks.map((book) => {
            const saved = isBookSaved(book);
            const pedestalBg =
              STUDIO_SPOTLIGHTS[book.category] || 'from-stone-100 via-stone-50 to-stone-200/50';

            return (
              <article
                key={book.id || book.slug}
                className="group bg-white rounded-[28px] border border-stone-200/90 hover:border-stone-300 hover:shadow-2xl hover:shadow-stone-900/10 transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Studio Pedestal Showcase */}
                <div
                  onClick={() => setSelectedBook(book)}
                  className={`relative bg-gradient-to-br ${pedestalBg} px-6 pt-10 pb-8 flex items-center justify-center border-b border-stone-100 cursor-pointer overflow-hidden`}
                >
                  {/* Top Left Free Value Pill */}
                  <div className="absolute top-4 left-4 flex items-center gap-1.5 z-20">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-700 text-white font-mono-meta text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      FREE PDF
                    </span>
                    {book.compareAtValue && (
                      <span className="px-2 py-0.5 rounded-full bg-white/85 border border-stone-200 font-mono-meta text-[10px] text-stone-400 line-through">
                        {book.compareAtValue}
                      </span>
                    )}
                  </div>

                  {/* Top Right Bookmark Toggle */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveBook(book);
                    }}
                    title={saved ? 'Remove from Reading Shelf' : 'Save to Reading Shelf'}
                    className={`absolute top-4 right-4 z-20 p-2 rounded-full border transition cursor-pointer ${
                      saved
                        ? 'bg-[#0F172A] border-[#0F172A] text-amber-300 shadow-md'
                        : 'bg-white/90 border-stone-200 text-stone-500 hover:text-[#0F172A]'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-amber-300' : ''}`} />
                  </button>

                  {/* Tactile 3D Hardcover Book */}
                  <Book3DCover book={book} size="card" />
                </div>

                {/* Book Typography & Actions */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-meta text-[10px] uppercase tracking-[0.16em] text-amber-800 font-bold">
                        {book.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/70">
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>{book.rating || '4.9'}</span>
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedBook(book)}
                      className="font-serif-editorial text-2xl font-semibold text-[#0F172A] leading-snug group-hover:text-amber-900 transition cursor-pointer"
                    >
                      {book.title}
                    </h3>

                    <p className="text-xs sm:text-[13px] text-stone-600 line-clamp-2 leading-relaxed">
                      {book.subtitle || book.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono-meta pt-3 border-t border-stone-100">
                      <span>By {book.author}</span>
                      <span>
                        {book.pageCount || 96}p &bull; {(book.downloadCount || 0).toLocaleString('en-US')} dl
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        onClick={() => requestFreeDownload(book)}
                        className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer active:scale-95 shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Get Free PDF</span>
                      </button>

                      <button
                        onClick={() => setReaderBook(book)}
                        className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-stone-100 hover:bg-amber-50 text-slate-900 hover:text-amber-950 border border-transparent hover:border-amber-200 text-xs font-semibold transition cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                        <span>Read Online</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
