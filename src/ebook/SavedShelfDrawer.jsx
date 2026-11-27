import React from 'react';
import { Bookmark, BookOpen, Download, Trash2, X } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function SavedShelfDrawer() {
  const {
    isShelfOpen,
    setIsShelfOpen,
    savedBooks,
    toggleSaveBook,
    setReaderBook,
    requestFreeDownload
  } = useEbooks();

  if (!isShelfOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col border-l border-stone-200">
        
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-amber-700" />
            <div>
              <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A]">
                Your Reading Shelf
              </h3>
              <span className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-500">
                {savedBooks.length} Saved {savedBooks.length === 1 ? 'Edition' : 'Editions'}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsShelfOpen(false)}
            className="p-2 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {savedBooks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 space-y-3">
              <Bookmark className="w-10 h-10 text-stone-300" />
              <h4 className="font-serif-editorial text-xl font-semibold text-slate-800">
                Your shelf is currently empty
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                Tap the bookmark icon on any book in the library to save it here for instant reading later.
              </p>
            </div>
          ) : (
            savedBooks.map((book) => (
              <div
                key={book.id || book.slug}
                className="bg-white p-4 rounded-2xl border border-stone-200/90 flex gap-4 items-center shadow-2xs"
              >
                <Book3DCover book={book} size="thumb" />

                <div className="flex-1 min-w-0 space-y-1">
                  <span className="font-mono-meta text-[9px] uppercase tracking-wider text-amber-800 block">
                    {book.category}
                  </span>
                  <h4 className="font-serif-editorial text-base font-semibold text-[#0F172A] truncate">
                    {book.title}
                  </h4>
                  <p className="text-[11px] text-stone-500">By {book.author}</p>

                  <div className="flex items-center gap-2 pt-1.5">
                    <button
                      onClick={() => {
                        setIsShelfOpen(false);
                        setReaderBook(book);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-800 text-[11px] font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" /> Read
                    </button>
                    <button
                      onClick={() => requestFreeDownload(book)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </button>
                    <button
                      onClick={() => toggleSaveBook(book)}
                      className="ml-auto p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
