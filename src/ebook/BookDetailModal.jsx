import React from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  Star,
  X
} from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function BookDetailModal() {
  const {
    selectedBook,
    setSelectedBook,
    setReaderBook,
    requestFreeDownload,
    toggleSaveBook,
    isBookSaved
  } = useEbooks();

  if (!selectedBook) return null;

  const saved = isBookSaved(selectedBook);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
      onClick={() => setSelectedBook(null)}
    >
      <div
        className="relative bg-[#FAF8F5] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto no-scrollbar border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setSelectedBook(null)}
          className="sticky top-4 float-right mr-4 mt-4 z-30 p-2 rounded-full bg-white/95 hover:bg-stone-200 text-slate-700 border border-stone-200 shadow-xs cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          
          {/* Left Stage: 3D Book & Quick Metadata (5 cols) */}
          <div className="md:col-span-5 bg-gradient-to-b from-[#F1ECE3] to-[#EAE3D7] p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-stone-200/80">
            <Book3DCover book={selectedBook} size="modal" />

            {/* Value Callout */}
            <div className="mt-7 flex items-center gap-2 font-mono-meta text-xs">
              {selectedBook.compareAtValue && (
                <span className="line-through text-stone-400">
                  {selectedBook.compareAtValue}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-emerald-700 text-white font-bold uppercase tracking-wider text-[10px]">
                $0.00 • Free Edition
              </span>
            </div>

            {/* Technical Specs Box */}
            <div className="mt-6 w-full bg-white/85 rounded-2xl border border-stone-200/90 p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="font-mono-meta text-[10px] uppercase text-stone-400 block">
                  Format
                </span>
                <strong className="text-slate-900">DRM-Free PDF</strong>
              </div>
              <div>
                <span className="font-mono-meta text-[10px] uppercase text-stone-400 block">
                  Length
                </span>
                <strong className="text-slate-900">{selectedBook.pageCount || 96} Pages</strong>
              </div>
              <div>
                <span className="font-mono-meta text-[10px] uppercase text-stone-400 block">
                  Read Time
                </span>
                <strong className="text-slate-900">{selectedBook.readingTime || '35 min'}</strong>
              </div>
              <div>
                <span className="font-mono-meta text-[10px] uppercase text-stone-400 block">
                  Language
                </span>
                <strong className="text-slate-900">{selectedBook.language || 'English'}</strong>
              </div>
            </div>
          </div>

          {/* Right Editorial Info (7 cols) */}
          <div className="md:col-span-7 p-6 sm:p-8 space-y-6 bg-white">
            
            {/* Category, Rating & Downloads */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono-meta text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                {selectedBook.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {selectedBook.rating || '4.9'} ({selectedBook.reviewCount || 120} reviews)
              </span>
              <span className="text-xs text-stone-500 font-mono-meta">
                &bull; {(selectedBook.downloadCount || 0).toLocaleString('en-US')} downloads
              </span>
            </div>

            {/* Title & Author */}
            <div className="space-y-2">
              <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A] leading-tight">
                {selectedBook.title}
              </h2>
              {selectedBook.subtitle && (
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                  {selectedBook.subtitle}
                </p>
              )}
              <p className="text-xs font-medium text-stone-500 pt-1">
                Written by <strong className="text-slate-900">{selectedBook.author}</strong> &bull; {selectedBook.edition || '2026 Free Edition'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={() => requestFreeDownload(selectedBook)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition shadow-md cursor-pointer active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download Free PDF ({selectedBook.fileSize || '2.8 MB'})</span>
              </button>

              <button
                onClick={() => {
                  const target = selectedBook;
                  setSelectedBook(null);
                  setReaderBook(target);
                }}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-700" />
                <span>Read Online</span>
              </button>

              <button
                onClick={() => toggleSaveBook(selectedBook)}
                title={saved ? 'Saved to Reading List' : 'Save for Later'}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                  saved
                    ? 'bg-[#0F172A] border-[#0F172A] text-amber-300'
                    : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-amber-300' : ''}`} />
              </button>
            </div>

            {/* Synopsis */}
            <div className="space-y-2 pt-2 border-t border-stone-100">
              <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Editorial Overview
              </h4>
              <p className="text-sm text-stone-700 leading-relaxed">
                {selectedBook.description}
              </p>
            </div>

            {/* Key Takeaways */}
            {Array.isArray(selectedBook.keyTakeaways) && selectedBook.keyTakeaways.length > 0 && (
              <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200/80 space-y-3">
                <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-amber-800 font-semibold">
                  Inside This Edition
                </h4>
                <ul className="space-y-2.5">
                  {selectedBook.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Table of Contents */}
            {Array.isArray(selectedBook.tableOfContents) && selectedBook.tableOfContents.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Table of Contents
                </h4>
                <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden bg-white">
                  {selectedBook.tableOfContents.map((item, idx) => (
                    <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="text-slate-800 font-medium">
                        <span className="font-mono-meta text-stone-400 mr-2">
                          0{item.chapter || idx + 1}
                        </span>
                        {item.title}
                      </span>
                      {item.pages && (
                        <span className="font-mono-meta text-[11px] text-stone-400">
                          p. {item.pages}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Global Reader Reviews */}
            {Array.isArray(selectedBook.reviews) && selectedBook.reviews.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> International Reader Notes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedBook.reviews.map((rev, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <strong className="text-slate-900">{rev.name}</strong>
                        <span className="text-[10px] font-mono-meta text-stone-500">{rev.location}</span>
                      </div>
                      <p className="text-xs text-stone-600 italic leading-relaxed">
                        “{rev.comment}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
