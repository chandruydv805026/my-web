import React, { useState } from 'react';
import { CheckCircle2, Download, Mail, Sparkles, X } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

/**
 * Celebratory Non-Blocking Confirmation Shown After Free PDF Starts Downloading
 */
export default function DownloadPromptModal() {
  const { downloadPromptBook, setDownloadPromptBook, subscribeEmail, triggerPdfDownload } = useEbooks();
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!downloadPromptBook) return null;

  const handleClose = () => {
    setSaved(false);
    setEmail('');
    setDownloadPromptBook(null);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await subscribeEmail({
        email: email.trim(),
        bookTitle: downloadPromptBook.title,
        source: 'ebook_download'
      });
      setSaved(true);
    } catch {
      // toast handles feedback
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-stone-200 relative space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-emerald-700 font-semibold block">
            Download Started • Free PDF
          </span>
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A] leading-snug">
            Enjoy “{downloadPromptBook.title}”
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Your DRM-free copy should begin saving automatically. Didn’t start?{' '}
            <button
              onClick={() => triggerPdfDownload(downloadPromptBook)}
              className="text-slate-900 font-semibold underline cursor-pointer"
            >
              Click here to download again
            </button>.
          </p>
        </div>

        {saved ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>You’re subscribed! We’ll email you whenever our next free playbook drops.</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200/80 space-y-3">
            <label className="block text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-700" />
              <span>Want early access to our upcoming free editions?</span>
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email (optional)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-xs text-slate-900 focus:outline-none focus:border-[#0F172A]"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                {loading ? '...' : 'Notify Me'}
              </button>
            </div>
          </form>
        )}

        <button
          onClick={handleClose}
          className="w-full py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-600 cursor-pointer"
        >
          Back to Library
        </button>
      </div>
    </div>
  );
}
