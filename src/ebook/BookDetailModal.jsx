import React from 'react';
import { ArrowUpRight, CheckCircle2, FileText, ShoppingBag, X } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function BookDetailModal() {
  const { selectedBook, closeBookDetails, openDownloadGate } = useEbooks();

  if (!selectedBook) return null;

  const buyLabel = selectedBook.price ? `Buy Now — ${selectedBook.price}` : 'Buy Now';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 overflow-y-auto flex items-center justify-center p-3 sm:p-6"
      onClick={closeBookDetails}
    >
      <div
        className="relative bg-white rounded-2xl shadow-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto no-scrollbar border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeBookDetails}
          className="sticky top-4 float-right mr-4 mt-4 z-30 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-slate-700 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          
          {/* Left Stage */}
          <div className="md:col-span-5 bg-[#FAF8F5] p-6 sm:p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-stone-200">
            <Book3DCover book={selectedBook} size="modal" />
            <div className="mt-5 w-full grid grid-cols-2 gap-2.5 text-center bg-white p-3.5 rounded-xl border border-stone-200 text-xs">
              <div>
                <span className="font-mono-meta text-[10px] text-stone-400 uppercase block">Format</span>
                <strong className="text-slate-900">Printable PDF</strong>
              </div>
              <div>
                <span className="font-mono-meta text-[10px] text-stone-400 uppercase block">Length</span>
                <strong className="text-slate-900">{selectedBook.pageCount || 96} Pages</strong>
              </div>
            </div>
          </div>

          {/* Right Info */}
          <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-block font-mono-meta text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                {selectedBook.category}
              </span>
              {selectedBook.price && (
                <div className="text-base font-bold text-[#0F172A]">
                  {selectedBook.compareAtValue && (
                    <span className="text-xs text-stone-400 line-through mr-2 font-normal">
                      {selectedBook.compareAtValue}
                    </span>
                  )}
                  <span>{selectedBook.price}</span>
                </div>
              )}
            </div>

            <div>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#0F172A] leading-tight">
                {selectedBook.title}
              </h2>
              {selectedBook.subtitle && (
                <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                  {selectedBook.subtitle}
                </p>
              )}
              <p className="text-xs text-stone-500 mt-2">
                By <strong className="text-slate-900">{selectedBook.author}</strong>
              </p>
            </div>

            {selectedBook.buyUrl ? (
              <a
                href={selectedBook.buyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>{buyLabel}</span>
                <ArrowUpRight className="w-4 h-4 opacity-80" />
              </a>
            ) : selectedBook.isFree ? (
              <button
                onClick={() => openDownloadGate(selectedBook)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer active:scale-95"
              >
                <ShoppingBag className="w-4 h-4 text-amber-300" />
                <span>Get Edition</span>
              </button>
            ) : null}

            <div className="space-y-2 pt-2 border-t border-stone-100">
              <h4 className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
                Overview
              </h4>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {selectedBook.description}
              </p>
            </div>

            {Array.isArray(selectedBook.keyTakeaways) && selectedBook.keyTakeaways.length > 0 && (
              <div className="bg-[#FAF8F5] rounded-xl p-4 border border-stone-200/80 space-y-2">
                <h4 className="font-mono-meta text-[10px] uppercase tracking-wider text-amber-800 font-semibold">
                  What You Will Learn
                </h4>
                <ul className="space-y-2">
                  {selectedBook.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-800">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(selectedBook.tableOfContents) && selectedBook.tableOfContents.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-400 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Contents Preview
                </h4>
                <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden text-xs">
                  {selectedBook.tableOfContents.map((item, idx) => (
                    <div key={idx} className="px-3.5 py-2 flex items-center justify-between">
                      <span className="text-slate-800 font-medium">
                        <span className="font-mono-meta text-stone-400 mr-2">0{item.chapter || idx + 1}</span>
                        {item.title}
                      </span>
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
