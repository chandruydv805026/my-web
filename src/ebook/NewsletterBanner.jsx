import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

export default function NewsletterBanner() {
  const { subscribeEmail } = useEbooks();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await subscribeEmail({ email: email.trim(), source: 'newsletter' });
      setSubscribed(true);
      setEmail('');
    } catch {
      // handled in toast
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="newsletter-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F3EFE8] via-[#FAF8F5] to-[#EDE6D8] border border-stone-200/90 p-8 sm:p-14 text-center">
        
        <div className="max-w-2xl mx-auto space-y-5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200 font-mono-meta text-[10px] uppercase tracking-[0.2em] text-amber-800 font-semibold">
            <Mail className="w-3.5 h-3.5" />
            <span>The Sunday Dispatch</span>
          </div>

          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#0F172A] leading-tight">
            Receive new free books the moment they publish.
          </h2>

          <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto leading-relaxed">
            Join curious readers across 40+ countries. Whenever we release a new playbook or curated PDF edition, we’ll send you the direct link—zero spam, unsubscribe in one click.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              <span>You’re on the list! Watch your inbox for our next release.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-md mx-auto pt-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 px-5 py-3.5 rounded-full bg-white border border-stone-300 text-sm text-slate-900 placeholder:text-stone-400 focus:outline-none focus:border-[#0F172A] shadow-2xs"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition shadow-md cursor-pointer active:scale-95 disabled:opacity-60"
              >
                <span>{submitting ? 'Joining...' : 'Join Free'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
}
