import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Minus,
  Moon,
  Plus,
  Sun,
  X
} from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

/**
 * Apple Books / Kindle-inspired Distraction-Free Web Reader
 * Supports Light, Warm Sepia, and Midnight Dark paper themes + adjustable typography.
 */
export default function InteractiveReaderModal() {
  const { readerBook, setReaderBook, requestFreeDownload } = useEbooks();
  const [chapterIndex, setChapterIndex] = useState(0);
  const [theme, setTheme] = useState('sepia'); // 'light' | 'sepia' | 'dark'
  const [fontSize, setFontSize] = useState(19);

  useEffect(() => {
    setChapterIndex(0);
  }, [readerBook]);

  if (!readerBook) return null;

  const chapters =
    Array.isArray(readerBook.chapters) && readerBook.chapters.length > 0
      ? readerBook.chapters
      : [
          {
            title: 'Edition Overview',
            content: readerBook.description || 'Enjoy this free digital edition from RatuFresh Press.'
          }
        ];

  const activeChapter = chapters[chapterIndex] || chapters[0];
  const progressPct = Math.round(((chapterIndex + 1) / chapters.length) * 100);

  const themeClasses = {
    light: {
      bg: 'bg-white text-slate-900',
      topbar: 'bg-white/90 border-stone-200 text-slate-900',
      muted: 'text-slate-500',
      card: 'bg-slate-50 border-slate-200'
    },
    sepia: {
      bg: 'bg-[#F8F3E8] text-[#2C241B]',
      topbar: 'bg-[#F8F3E8]/90 border-[#E5DEC9] text-[#2C241B]',
      muted: 'text-[#786B59]',
      card: 'bg-[#F1EAD8] border-[#DFD5BC]'
    },
    dark: {
      bg: 'bg-[#0B1120] text-slate-200',
      topbar: 'bg-[#0B1120]/90 border-slate-800 text-slate-100',
      muted: 'text-slate-400',
      card: 'bg-slate-900 border-slate-800'
    }
  }[theme];

  return (
    <div className={`fixed inset-0 z-50 flex flex-col ${themeClasses.bg} transition-colors duration-200`}>
      
      {/* Top Progress Strip */}
      <div className="h-1 w-full bg-black/10">
        <div
          className="h-full bg-amber-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Minimalist Reader Toolbar */}
      <header className={`sticky top-0 z-20 border-b backdrop-blur-md px-4 sm:px-8 h-14 flex items-center justify-between gap-3 ${themeClasses.topbar}`}>
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setReaderBook(null)}
            className="p-1.5 rounded-full hover:bg-black/10 transition cursor-pointer"
            title="Exit Reader"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h3 className="font-serif-editorial font-semibold text-sm sm:text-base truncate">
              {readerBook.title}
            </h3>
            <span className={`text-[10px] font-mono-meta block ${themeClasses.muted}`}>
              Chapter {chapterIndex + 1} of {chapters.length} &bull; {readerBook.author}
            </span>
          </div>
        </div>

        {/* Typography & Theme Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Font Size Controls */}
          <div className="hidden sm:flex items-center border border-current/15 rounded-full px-1.5 py-0.5 gap-1">
            <button
              onClick={() => setFontSize((s) => Math.max(15, s - 2))}
              className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
              title="Smaller text"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono-meta px-1">Aa</span>
            <button
              onClick={() => setFontSize((s) => Math.min(25, s + 2))}
              className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
              title="Larger text"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Paper Theme Switcher */}
          <div className="flex items-center gap-1 border border-current/15 rounded-full p-0.5">
            <button
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-full transition cursor-pointer ${theme === 'light' ? 'bg-slate-900 text-white' : ''}`}
              title="Crisp White"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('sepia')}
              className={`px-2 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                theme === 'sepia' ? 'bg-amber-800 text-white' : ''
              }`}
              title="Warm Paper"
            >
              Paper
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-full transition cursor-pointer ${theme === 'dark' ? 'bg-amber-400 text-slate-950' : ''}`}
              title="Midnight Night"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Direct Download Button */}
          <button
            onClick={() => requestFreeDownload(readerBook)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
          </button>
        </div>
      </header>

      {/* Main Centered Editorial Reading Measure */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-10 sm:py-16">
        <article className="max-w-2xl mx-auto space-y-8">
          
          {/* Chapter Select Pills */}
          {chapters.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {chapters.map((ch, idx) => (
                <button
                  key={idx}
                  onClick={() => setChapterIndex(idx)}
                  className={`px-3 py-1 rounded-full font-mono-meta text-[11px] transition cursor-pointer border ${
                    chapterIndex === idx
                      ? 'bg-amber-700 border-amber-700 text-white font-semibold'
                      : `border-current/20 opacity-70 hover:opacity-100`
                  }`}
                >
                  Ch {idx + 1}
                </button>
              ))}
            </div>
          )}

          {/* Chapter Heading */}
          <header className="space-y-3 border-b border-current/15 pb-6">
            <span className="font-mono-meta text-xs uppercase tracking-[0.2em] text-amber-600 font-semibold block">
              Chapter 0{chapterIndex + 1}
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold leading-tight">
              {activeChapter.title}
            </h1>
          </header>

          {/* Body Paragraphs */}
          <div
            className="font-serif-editorial space-y-6 leading-[1.78]"
            style={{ fontSize: `${fontSize}px` }}
          >
            {String(activeChapter.content || '')
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((para, i) => (
                <p key={i} className="opacity-95">
                  {para.trim()}
                </p>
              ))}
          </div>

          {/* End of Chapter / Navigation Footer */}
          <div className={`mt-14 p-6 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${themeClasses.card}`}>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
              <button
                disabled={chapterIndex === 0}
                onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-current/20 text-xs font-semibold disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                disabled={chapterIndex >= chapters.length - 1}
                onClick={() => setChapterIndex((i) => Math.min(chapters.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-current/20 text-xs font-semibold disabled:opacity-35 cursor-pointer"
              >
                Next Chapter <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => requestFreeDownload(readerBook)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Keep Full Edition (Free PDF)</span>
            </button>
          </div>

        </article>
      </div>
    </div>
  );
}
