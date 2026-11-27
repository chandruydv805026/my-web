import React from 'react';
import { Globe, Layers, ShieldCheck } from 'lucide-react';

export default function WhyFreeSection() {
  const pillars = [
    {
      num: '01',
      icon: Globe,
      accent: 'from-amber-400 to-amber-600',
      title: 'Knowledge Without Borders',
      desc: 'Great ideas shouldn’t hide behind $39 paywalls or regional payment errors. Every edition here is open equally to readers in New York, London, Berlin, Toronto, and beyond.'
    },
    {
      num: '02',
      icon: Layers,
      accent: 'from-emerald-400 to-teal-500',
      title: 'Craft Over Clutter',
      desc: 'No padded filler chapters or shallow blog-post bundles. Each volume is edited cleanly for speed, aesthetic clarity, and real practical leverage.'
    },
    {
      num: '03',
      icon: ShieldCheck,
      accent: 'from-sky-400 to-indigo-500',
      title: 'Pure Portable PDFs',
      desc: 'No forced accounts, no locked reader apps, and zero DRM. Save clean typeset PDFs directly to your Mac, Kindle, iPad, or phone forever.'
    }
  ];

  return (
    <section id="why-free" className="hero-velvet text-stone-100 py-16 sm:py-24 border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="max-w-2xl mb-12 sm:mb-16 space-y-3">
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold block">
            The Open Press Manifesto
          </span>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-white leading-tight">
            Why are all RatuFresh Press editions free?
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Because remarkable ideas travel farthest when friction is zero. Read cleanly, apply freely, and pass a link to someone building something ambitious.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="relative overflow-hidden p-7 rounded-3xl bg-white/[0.04] backdrop-blur-md border border-white/10 hover:border-amber-300/35 transition space-y-4"
              >
                <div className={`absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${item.accent}`} />

                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono-meta text-xs text-amber-300 font-bold">
                    {item.num}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-amber-200">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-serif-editorial text-2xl font-medium text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
