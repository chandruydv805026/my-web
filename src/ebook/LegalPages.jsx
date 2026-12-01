import React from 'react';
import { ArrowLeft, BookOpen, Mail, ShieldCheck } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

/**
 * Trust & Compliance Pages:
 * /about, /contact, /privacy-policy, /terms
 */
export default function LegalPages() {
  const { currentRoute, navigateBackHome, siteConfig } = useEbooks();
  const contactEmail = siteConfig?.contactEmail || 'hello@ratufresh.me';

  const Container = ({ badge, title, children }) => (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <button
        onClick={navigateBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#0F172A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to eBook Store</span>
      </button>

      <article className="bg-white rounded-2xl border border-stone-200/90 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="space-y-2 border-b border-stone-100 pb-5">
          <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-amber-800 font-semibold">
            {badge}
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            {title}
          </h1>
          <p className="text-xs text-stone-400 font-mono-meta">
            Last Updated: December 2026 &bull; ratufresh.me
          </p>
        </div>

        <div className="space-y-5 text-sm text-stone-700 leading-relaxed">
          {children}
        </div>
      </article>
    </div>
  );

  if (currentRoute === '/about') {
    return (
      <Container badge="About RatuFresh" title="About RatuFresh Press">
        <p>
          <strong>RatuFresh Press (ratufresh.me)</strong> is an independent digital publishing storefront dedicated to high-craft, illustrated playbooks, wellness manuals, and printable PDF guides for readers worldwide.
        </p>
        <p>
          Our curated digital editions cover yoga, mindfulness, business strategy, modern technology, productivity, and personal mastery—delivered cleanly for desktop, tablet, Kindle, and phone.
        </p>
        <div className="bg-[#FAF8F5] p-5 rounded-xl border border-stone-200 flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-stone-600 space-y-1">
            <strong className="text-slate-900 block">Instant Digital Delivery</strong>
            <span>Every edition links directly to verified checkout so you receive your high-resolution printable PDF within seconds.</span>
          </div>
        </div>
      </Container>
    );
  }

  if (currentRoute === '/contact') {
    return (
      <Container badge="Get in Touch" title="Contact Us">
        <p>
          Have a question about an eBook order, PDF delivery, or want to reach our editorial team? We read every message carefully.
        </p>
        <div className="bg-[#FAF8F5] p-6 rounded-xl border border-stone-200 space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
            <Mail className="w-5 h-5 text-amber-700" />
            <span>Direct Support Email</span>
          </div>
          <a
            href={`mailto:${contactEmail}`}
            className="inline-block font-mono-meta text-sm text-emerald-800 font-bold underline"
          >
            {contactEmail}
          </a>
          <p className="text-xs text-stone-500">
            Typical response time: within 24–48 business hours.
          </p>
        </div>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          Copyright &amp; Content Inquiries
        </h3>
        <p>
          All publications listed on ratufresh.me are original digital editions or distributed with authorization. For copyright questions, email <strong>{contactEmail}</strong>.
        </p>
      </Container>
    );
  }

  if (currentRoute === '/privacy-policy') {
    return (
      <Container badge="Legal & Compliance" title="Privacy Policy">
        <p>
          Your privacy is important to us at <strong>RatuFresh Press</strong> (accessible from <strong>https://ratufresh.me</strong>). This Privacy Policy explains what limited information is processed when you browse our storefront.
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          1. Checkout &amp; Third-Party Payment Partners
        </h3>
        <p>
          Purchases are completed through trusted third-party checkout providers (such as Gumroad). We do not collect or store payment card details on ratufresh.me servers. Any email provided during checkout is used solely for order delivery and support.
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          2. Cookies &amp; Analytics
        </h3>
        <p>
          We use lightweight referral tracking and optional standard analytics cookies (such as Google Analytics) to understand visitor traffic sources and improve page speed and catalog quality.
        </p>
        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-5 h-5 text-emerald-700 flex-shrink-0" />
          <span>Questions about privacy or data removal? Email <strong>{contactEmail}</strong>.</span>
        </div>
      </Container>
    );
  }

  // '/terms'
  return (
    <Container badge="Legal & Licensing" title="Terms of Service">
      <p>
        By accessing <strong>https://ratufresh.me</strong> and purchasing or accessing any digital eBook or printable PDF, you agree to the following Terms of Service.
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        1. Personal Educational License
      </h3>
      <p>
        All PDFs and eBooks sold on RatuFresh Press are licensed for your <strong>personal, non-commercial reading and educational use</strong> across your personal devices (computer, tablet, smartphone, e-reader).
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        2. Restrictions
      </h3>
      <p>
        You may not repackage, resell, redistribute, or upload purchased PDF editions to public file-sharing sites or marketplaces without written permission from RatuFresh Press.
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        3. Educational Disclaimer
      </h3>
      <p>
        Content inside our wellness, strategy, and educational eBooks is provided for informational purposes only and does not constitute certified medical, legal, or financial advice.
      </p>
    </Container>
  );
}
