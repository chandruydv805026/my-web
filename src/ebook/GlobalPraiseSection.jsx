import React from 'react';
import { Quote, Star } from 'lucide-react';

const GLOBAL_READERS = [
  {
    name: 'Daniel Mercer',
    role: 'Product Designer',
    city: 'Austin, USA',
    initials: 'DM',
    badgeBg: '#FDE68A',
    book: 'The Quiet Leverage',
    quote:
      'I rarely bookmark websites anymore, but RatuFresh Press feels like stumbling onto an independent boutique bookshop. Zero popups, gorgeous reader, and genuinely insightful playbooks.'
  },
  {
    name: 'Sophie Laurent',
    role: 'Founder & Strategy Lead',
    city: 'London, UK',
    initials: 'SL',
    badgeBg: '#A7F3D0',
    book: 'Prompt to Product',
    quote:
      'Downloaded Prompt to Product on the Underground and read the whole PDF on my iPad before arriving at King’s Cross. Crisp writing without a single page of filler.'
  },
  {
    name: 'Hannah Weber',
    role: 'Research Fellow',
    city: 'Berlin, Germany',
    initials: 'HW',
    badgeBg: '#BFDBFE',
    book: 'Deep Attention',
    quote:
      'The interactive Sepia web reader is cleaner than most paid reading apps. Put the 90-minute focus system straight into practice this week.'
  },
  {
    name: 'Noah Brooks',
    role: 'Software Engineer',
    city: 'Toronto, Canada',
    initials: 'NB',
    badgeBg: '#DDD6FE',
    book: 'First Principles of Clean Wealth',
    quote:
      'Most free PDFs online are glorified sales brochures. These editions actually respect the reader’s intelligence and time.'
  },
  {
    name: 'Maya Lin',
    role: 'Creative Director',
    city: 'Singapore',
    initials: 'ML',
    badgeBg: '#FECDD3',
    book: 'Typography & Silent Craft',
    quote:
      'Even the website itself demonstrates the design craft it teaches. Sent the link to our entire remote design team.'
  },
  {
    name: 'Ethan Walker',
    role: 'Independent Author',
    city: 'Melbourne, Australia',
    initials: 'EW',
    badgeBg: '#FED7AA',
    book: 'The Asymmetric Morning',
    quote:
      'Read two chapters over morning coffee and immediately saved three more books to my Reading Shelf. Hard to believe everything is 100% free.'
  }
];

export default function GlobalPraiseSection() {
  return (
    <section id="global-praise" className="bg-white border-t border-stone-200/80 py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3">
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-amber-800 font-semibold block">
            Read Across 40+ Countries
          </span>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#0F172A] tracking-tight">
            Loved by curious minds worldwide.
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Builders, designers, researchers, and founders share why they keep RatuFresh editions on their reading devices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GLOBAL_READERS.map((r, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-3xl bg-[#FAF9F6] border border-stone-200/90 hover:border-stone-300 hover:shadow-lg hover:shadow-stone-900/5 transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-stone-300" />
                </div>

                <p className="text-sm text-slate-700 leading-relaxed font-normal">
                  “{r.quote}”
                </p>
              </div>

              <div className="pt-4 border-t border-stone-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-slate-900 flex-shrink-0"
                    style={{ backgroundColor: r.badgeBg }}
                  >
                    {r.initials}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#0F172A] truncate">{r.name}</h4>
                    <span className="text-[11px] text-stone-500 block truncate">
                      {r.role} &bull; {r.city}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
