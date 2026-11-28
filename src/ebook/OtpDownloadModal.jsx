import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  X
} from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import Book3DCover from './Book3DCover';

export default function OtpDownloadModal() {
  const {
    otpModalBook,
    closeDownloadGate,
    registerOtpBackHandler,
    attribution,
    setEbooks,
    showToast
  } = useEbooks();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'unlocked'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [protectedDownloadUrl, setProtectedDownloadUrl] = useState('');
  const [downloadFilename, setDownloadFilename] = useState('ebook.pdf');

  // Reset modal whenever opened for a new book
  useEffect(() => {
    if (otpModalBook) {
      setStep('email');
      setOtp('');
      setErrorMsg('');
      setProtectedDownloadUrl('');
      setCooldown(0);
    }
  }, [otpModalBook]);

  // Allow hardware/browser Back button inside OTP verification step to step back to Email input
  useEffect(() => {
    return registerOtpBackHandler(() => {
      if (step === 'otp') {
        setStep('email');
        setErrorMsg('');
        return true;
      }
      return false;
    });
  }, [step, registerOtpBackHandler]);

  // 60-second resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  if (!otpModalBook) return null;

  const bookId = otpModalBook.id || otpModalBook._id || otpModalBook.slug;

  const triggerProtectedDownload = (url, filename) => {
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename || 'RatuFresh-Edition.pdf');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ebooks/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          ebookId: bookId,
          website_hp: honeypot
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.retryAfterSeconds) {
          setCooldown(Math.min(60, Number(data.retryAfterSeconds)));
        }
        setErrorMsg(data.message || 'Unable to send verification code.');
        return;
      }

      setCooldown(data.cooldownSeconds || 60);
      setStep('otp');
      showToast('4-digit OTP sent! Please check your email inbox.');
    } catch {
      setErrorMsg('Network error sending OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!otp.trim() || otp.trim().length < 4) {
      setErrorMsg('Please enter the 4-digit code sent to your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ebooks/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: otp.trim(),
          ebookId: bookId,
          trafficSource: attribution?.source || 'Direct',
          utmCampaign: attribution?.utmCampaign || ''
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Invalid verification code.');
        return;
      }

      setProtectedDownloadUrl(data.downloadUrl);
      setDownloadFilename(data.filename || 'RatuFresh-Edition.pdf');
      setStep('unlocked');

      // Update live download count in library state
      setEbooks((prev) =>
        prev.map((b) =>
          (b.id === otpModalBook.id || b.slug === otpModalBook.slug)
            ? { ...b, downloadCount: (b.downloadCount || 0) + 1 }
            : b
        )
      );

      // Start instant PDF download immediately
      triggerProtectedDownload(data.downloadUrl, data.filename);
      showToast(`Verified! Downloading "${otpModalBook.title}" PDF...`);
    } catch {
      setErrorMsg('Verification error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={closeDownloadGate}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-stone-200 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeDownloadGate}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Book Preview Strip */}
        <div className="bg-[#FAF8F5] px-6 py-5 border-b border-stone-200 flex items-center gap-4">
          <Book3DCover book={otpModalBook} size="thumb" />
          <div className="min-w-0 pr-6">
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-emerald-800 font-semibold block">
              Free Protected PDF
            </span>
            <h4 className="font-serif-editorial text-lg font-semibold text-[#0F172A] truncate">
              {otpModalBook.title}
            </h4>
            <p className="text-[11px] text-stone-500 truncate">
              {otpModalBook.pageCount || 96} Pages &bull; Printable Edition
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: EMAIL INPUT */}
          {step === 'email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                  Enter your email to get your free eBook
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  We’ll email you a quick 4-digit verification code so you can unlock and download the PDF instantly—no password or signup needed.
                </p>
              </div>

              {/* Hidden Anti-Bot Honeypot Trap */}
              <div className="sr-only" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Valid Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-300 text-sm text-slate-900 placeholder:text-stone-400 focus:outline-none focus:border-[#0F172A]"
                  />
                </div>
                <span className="text-[11px] text-stone-400 mt-1.5 block flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  Disposable / temp emails &amp; +aliases are blocked automatically.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition shadow-md cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Sending Verification Code...' : 'Send OTP →'}
              </button>
            </form>
          )}

          {/* STEP 2: 4-DIGIT OTP VERIFICATION */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-meta text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full font-semibold">
                  <KeyRound className="w-3 h-3" /> Step 2 of 2
                </span>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                  Enter 4-Digit OTP
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  We sent a code to <strong className="text-slate-900">{email}</strong>.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setErrorMsg('');
                    }}
                    className="text-amber-800 underline font-medium cursor-pointer"
                  >
                    Change email
                  </button>
                </p>
              </div>

              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  autoFocus
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • •"
                  className="w-full py-3.5 px-4 rounded-xl border-2 border-stone-300 focus:border-[#0F172A] text-center font-mono-meta text-2xl font-bold tracking-[0.65em] text-[#0F172A] focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-stone-500 mt-2">
                  <span>Expires in 10 minutes</span>
                  {cooldown > 0 ? (
                    <span className="font-mono-meta text-stone-400">
                      Resend in {cooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={loading}
                      className="inline-flex items-center gap-1 text-slate-900 font-semibold hover:underline cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Resend OTP
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full py-3.5 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition shadow-md cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Verifying Code...' : 'Verify & Download Free PDF'}
              </button>
            </form>
          )}

          {/* STEP 3: UNLOCKED & INSTANT DOWNLOAD */}
          {step === 'unlocked' && (
            <div className="text-center space-y-4 py-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                  Verified! Downloading PDF...
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Your free copy of <strong>“{otpModalBook.title}”</strong> is downloading via a protected temporary link.
                </p>
              </div>

              <button
                onClick={() => triggerProtectedDownload(protectedDownloadUrl, downloadFilename)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Download PDF Again</span>
              </button>

              <p className="text-[11px] text-stone-400 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Protected link valid for this browser session (15 min)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
