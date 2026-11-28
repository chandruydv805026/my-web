import React from 'react';
import { ArrowLeft, Mail, ShieldCheck, BookOpen } from 'lucide-react';
import { useEbooks } from '../context/EbookContext';

/**
 * Trust & Google AdSense-Ready Legal Pages:
 * /about, /contact, /privacy-policy, /terms
 */
export default function LegalPages() {
  const { currentRoute, navigateBackHome, siteConfig } = useEbooks();
  const contactEmail = siteConfig?.contactEmail || 'hello@ratufresh.me';

  const Container = ({ badge, title, children }) => (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <button
        onClick={navigateBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#0F172A] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Free eBook Library</span>
      </button>

      <article className="bg-white rounded-3xl border border-stone-200/90 p-7 sm:p-11 shadow-xs space-y-6">
        <div className="space-y-2 border-b border-stone-100 pb-6">
          <span className="font-mono-meta text-[10px] uppercase tracking-[0.2em] text-amber-800 font-semibold">
            {badge}
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#0F172A]">
            {title}
          </h1>
          <p className="text-xs text-stone-400 font-mono-meta">
            Last Updated: November 2026 &bull; ratufresh.me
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
          <strong>RatuFresh Press (ratufresh.me)</strong> is an independent digital publishing library dedicated to making high-craft, practical playbooks, visual guides, and printable PDFs accessible free of charge to curious readers worldwide.
        </p>
        <p>
          Our curated editions span business strategy, artificial intelligence workflows, deep focus, clean wealth principles, typography, and personal mastery. Rather than burying actionable frameworks behind expensive paywalls or bloated accounts, we offer verified instant PDF downloads you can read on any tablet, Kindle, phone, or desktop.
        </p>
        <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-stone-200 flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-stone-600 space-y-1">
            <strong className="text-slate-900 block">Zero Login Required</strong>
            <span>Simply enter a valid email address and confirm your 4-digit verification code to unlock and keep any PDF edition for personal use.</span>
          </div>
        </div>
      </Container>
    );
  }

  if (currentRoute === '/contact') {
    return (
      <Container badge="Get in Touch" title="Contact Us">
        <p>
          Have a question about an eBook, need help receiving your verification email, or want to discuss partnerships and content suggestions? We read every message carefully.
        </p>
        <div className="bg-[#FAF8F5] p-6 rounded-2xl border border-stone-200 space-y-3">
          <div className="flex items-center gap-2.5 text-slate-900 font-semibold">
            <Mail className="w-5 h-5 text-amber-700" />
            <span>Direct Editorial Email</span>
          </div>
          <a
            href={`mailto:${contactEmail}`}
            className="inline-block font-mono-meta text-sm text-emerald-800 font-bold underline"
          >
            {contactEmail}
          </a>
          <p className="text-xs text-stone-500">
            Typical response time: within 24–48 business hours (US/UK &amp; International inquiries).
          </p>
        </div>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          Copyright &amp; Content Inquiries
        </h3>
        <p>
          All publications hosted on ratufresh.me are original digital editions or distributed with verified authorization. If you have any DMCA or copyright questions, email us directly at <strong>{contactEmail}</strong> for prompt review.
        </p>
      </Container>
    );
  }

  if (currentRoute === '/privacy-policy') {
    return (
      <Container badge="Legal & Compliance" title="Privacy Policy">
        <p>
          Your privacy is important to us at <strong>RatuFresh Press</strong> (accessible from <strong>https://ratufresh.me</strong>). This Privacy Policy explains how we collect, use, and protect limited information when you download free PDFs or browse our library.
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          1. Email Verification &amp; Data Use
        </h3>
        <p>
          To prevent automated spam and deliver protected PDF links, we ask visitors to verify a valid email address via a one-time 4-digit verification code (OTP). We store your email address alongside the title of the book downloaded and referral source strictly for delivery security, anti-abuse limits, and occasional notifications of new free editions. You may request removal at any time by contacting us at <strong>{contactEmail}</strong>.
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          2. Cookies, Analytics &amp; Third-Party Advertising
        </h3>
        <p>
          We use lightweight privacy-respecting referral tracking and standard analytics cookies (such as Google Analytics and potential future Google AdSense partners) to understand visitor traffic sources and keep our books 100% free. Third-party vendors, including Google, may use cookies to serve content or ads based on prior visits. Users may opt out of personalized advertising by visiting Google Ads Settings.
        </p>
        <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
          3. Security &amp; Disposable Email Filtering
        </h3>
        <p>
          Automated checks verify domain mail-exchange validity and block disposable or temporary email domains solely to maintain fair access to our free library. We never sell or rent verified email addresses to third-party data brokers.
        </p>
        <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900">
          <ShieldCheck className="w-5 h-5 text-emerald-700 flex-shrink-0" />
          <span>Questions about privacy or GDPR/CCPA requests? Email <strong>{contactEmail}</strong>.</span>
        </div>
      </Container>
    );
  }

  // '/terms'
  return (
    <Container badge="Legal & Licensing" title="Terms of Service">
      <p>
        By accessing <strong>https://ratufresh.me</strong> and downloading any free digital eBook or printable PDF, you agree to comply with the following Terms of Service.
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        1. Personal Educational License
      </h3>
      <p>
        All PDFs and eBooks provided on RatuFresh Press are licensed free of charge for your <strong>personal, non-commercial reading and educational use</strong>. You may save them across your personal devices (computer, tablet, smartphone, e-reader).
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        2. Restrictions
      </h3>
      <p>
        You may not repackage, resell, scrape in bulk, redistribute protected direct file URLs, or upload our original PDFs to paid marketplaces without explicit written permission from RatuFresh Press.
      </p>
      <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] pt-2">
        3. Educational Disclaimer
      </h3>
      <p>
        Content inside our strategy, technology, wellness, and finance books is provided purely for educational and informational purposes and does not constitute certified legal, medical, or financial investment advice.
      </p>
    </Container>
  );
}
