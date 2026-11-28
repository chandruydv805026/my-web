import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Check,
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';
import Book3DCover from './Book3DCover';

const ACCENT_SWATCHES = [
  { name: 'Obsidian', hex: '#0F172A' },
  { name: 'Midnight Navy', hex: '#1E3A5F' },
  { name: 'Botanical Forest', hex: '#14532D' },
  { name: 'Cognac Amber', hex: '#78350F' },
  { name: 'Editorial Plum', hex: '#4C1D95' },
  { name: 'Oxblood Crimson', hex: '#7F1D1D' }
];

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  author: 'RatuFresh Editorial',
  category: 'Business & Strategy',
  coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&auto=format&fit=crop&q=85',
  accentColor: '#0F172A',
  pdfUrl: '',
  description: '',
  keyTakeawaysText: '',
  chapter1Title: 'Chapter 1: Overview & Guide',
  chapter1Content: '',
  pageCount: 64,
  fileSize: '2.2 MB',
  featured: false,
  hideOverlayText: false
};

const UTM_LINKS = [
  { label: 'Pinterest', url: 'https://ratufresh.me/?utm_source=pinterest' },
  { label: 'Instagram / Reels', url: 'https://ratufresh.me/?utm_source=instagram&utm_medium=reels' },
  { label: 'X (Twitter)', url: 'https://ratufresh.me/?utm_source=x' },
  { label: 'Threads', url: 'https://ratufresh.me/?utm_source=threads' },
  { label: 'YouTube', url: 'https://ratufresh.me/?utm_source=youtube' }
];

export default function AdminEbookStudio() {
  const {
    adminUser,
    loginAdmin,
    logoutAdmin,
    navigateTo,
    ebooks,
    fetchEbooks,
    downloadLogs,
    trafficStats,
    fetchAdminAnalytics,
    siteConfig,
    setSiteConfig,
    showToast
  } = useEbooks();

  // Login State
  const [email, setEmail] = useState('admin@ratumart.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard Tabs
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'emails' | 'traffic' | 'settings'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  // Settings form state
  const [configForm, setConfigForm] = useState({
    downloadRule: 'multi',
    dailyOtpLimit: 8,
    gaMeasurementId: '',
    contactEmail: 'hello@ratufresh.me'
  });

  useEffect(() => {
    if (siteConfig) {
      setConfigForm({
        downloadRule: siteConfig.downloadRule || 'multi',
        dailyOtpLimit: siteConfig.dailyOtpLimit || 8,
        gaMeasurementId: siteConfig.gaMeasurementId || '',
        contactEmail: siteConfig.contactEmail || 'hello@ratufresh.me'
      });
    }
  }, [siteConfig]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      await loginAdmin(email, password);
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-200 p-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateTo('/')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#0F172A] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Library
            </button>
            <span className="font-mono-meta text-[10px] uppercase tracking-widest text-amber-800 font-bold">
              Admin Panel
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-amber-300 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#0F172A]">
              RatuFresh Admin Panel
            </h1>
            <p className="text-xs text-stone-500">
              Sign in to manage eBooks, view verified emails, export CSV logs, and check traffic analytics.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#0F172A]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#0F172A]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition shadow-md cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing In...' : 'Open Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalBookDownloads = ebooks.reduce((sum, b) => sum + (b.downloadCount || 0), 0);
  const uniqueEmailsCount = new Set(downloadLogs.map((l) => l.canonicalEmail || l.email)).size;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingId(book.id || book._id);
    const firstChap =
      Array.isArray(book.chapters) && book.chapters[0]
        ? book.chapters[0]
        : { title: 'Chapter 1: Overview', content: '' };
    setForm({
      title: book.title || '',
      subtitle: book.subtitle || '',
      author: book.author || 'RatuFresh Editorial',
      category: book.category || 'Business & Strategy',
      coverImage: book.coverImage || '',
      accentColor: book.accentColor || '#0F172A',
      pdfUrl: book.pdfUrl || '',
      description: book.description || '',
      keyTakeawaysText: Array.isArray(book.keyTakeaways) ? book.keyTakeaways.join('\n') : '',
      chapter1Title: firstChap.title || 'Chapter 1: Overview',
      chapter1Content: firstChap.content || '',
      pageCount: book.pageCount || 64,
      fileSize: book.fileSize || '2.2 MB',
      featured: Boolean(book.featured),
      hideOverlayText: Boolean(book.hideOverlayText)
    });
    setIsModalOpen(true);
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/ebooks/upload-cover', {
        method: 'POST',
        credentials: 'include',
        body: fd
      });
      const data = await res.json();
      if (data.success && data.url) {
        setForm((prev) => ({ ...prev, coverImage: data.url }));
        showToast('Cover photo uploaded!');
      } else {
        showToast(data.message || 'Upload failed', 'info');
      }
    } catch {
      showToast('Cover upload error', 'info');
    } finally {
      setUploadingCover(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      showToast(`File is ${mb} MB. Max 10 MB allowed per PDF — compress with ilovepdf.com first.`, 'info');
      return;
    }
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/ebooks/upload-pdf', {
        method: 'POST',
        credentials: 'include',
        body: fd
      });
      const data = await res.json();
      if (data.success && data.url) {
        setForm((prev) => ({ ...prev, pdfUrl: data.url, fileSize: data.fileSize || prev.fileSize }));
        showToast(`PDF saved to Cloudinary (${data.fileSize})!`);
      } else {
        showToast(data.message || 'PDF upload failed', 'info');
      }
    } catch {
      showToast('PDF upload error', 'info');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      author: form.author.trim() || 'RatuFresh Editorial',
      category: form.category,
      coverImage: form.coverImage,
      accentColor: form.accentColor,
      pdfUrl: form.pdfUrl.trim(),
      description: form.description.trim(),
      keyTakeaways: form.keyTakeawaysText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      chapters: form.chapter1Content.trim()
        ? [{ title: form.chapter1Title.trim() || 'Chapter 1', content: form.chapter1Content.trim() }]
        : [],
      pageCount: Number(form.pageCount) || 64,
      fileSize: form.fileSize || '2.2 MB',
      featured: Boolean(form.featured),
      hideOverlayText: Boolean(form.hideOverlayText),
      isFree: true,
      published: true
    };

    try {
      const url = editingId ? `/api/ebooks/${editingId}` : '/api/ebooks';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        await fetchEbooks(true);
        setIsModalOpen(false);
        showToast(editingId ? 'eBook updated!' : 'New eBook published!');
      } else {
        showToast(data.message || 'Save failed', 'info');
      }
    } catch {
      showToast('Network error saving eBook', 'info');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (book) => {
    const id = book.id || book._id;
    if (!id || String(id).startsWith('seed-')) return;
    try {
      await fetch(`/api/ebooks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ featured: true })
      });
      await fetchEbooks(true);
      showToast(`"${book.title}" is now Featured!`);
    } catch {}
  };

  const handleDeleteBook = async (book) => {
    const id = book.id || book._id;
    if (!id || String(id).startsWith('seed-')) return;
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    try {
      await fetch(`/api/ebooks/${id}`, { method: 'DELETE', credentials: 'include' });
      await fetchEbooks(true);
      showToast('eBook deleted', 'info');
    } catch {}
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/site-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(configForm)
      });
      const data = await res.json();
      if (data.success) {
        setSiteConfig(data.config);
        showToast('Rules & Tracking Settings saved!');
      }
    } catch {
      showToast('Failed to update settings', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Admin Header */}
      <header className="bg-[#0F172A] text-white sticky top-0 z-30 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <h1 className="font-serif-editorial text-lg sm:text-xl font-semibold">
              RatuFresh <span className="text-amber-300 font-normal italic">Admin Control</span>
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigateTo('/')}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </button>
            <button
              onClick={logoutAdmin}
              className="px-3.5 py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* 4 Overview Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-400">
              Published eBooks
            </span>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1">
              {ebooks.length}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-400">
              Total Book Downloads
            </span>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-bold text-emerald-700 mt-1">
              {totalBookDownloads.toLocaleString('en-US')}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-400">
              Verified Emails
            </span>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-bold text-amber-700 mt-1">
              {uniqueEmailsCount}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[10px] uppercase tracking-wider text-stone-400">
              Tracked Visits
            </span>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-bold text-indigo-700 mt-1">
              {(trafficStats?.totalVisits || 0).toLocaleString('en-US')}
            </div>
          </div>
        </div>

        {/* Navigation Tabs & Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'books', label: `eBooks (${ebooks.length})`, icon: BookOpen },
              { id: 'emails', label: `Verified Emails (${downloadLogs.length})`, icon: Mail },
              { id: 'traffic', label: 'Traffic Sources (UTM)', icon: BarChart3 },
              { id: 'settings', label: 'Rules & Analytics', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'books') fetchAdminAnalytics();
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New eBook</span>
          </button>
        </div>

        {/* TAB 1: EBOOKS & DOWNLOAD COUNTS */}
        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ebooks.map((book) => (
              <div
                key={book.id || book.slug}
                className="bg-white p-5 rounded-2xl border border-stone-200 flex gap-5 items-center shadow-2xs"
              >
                <Book3DCover book={book} size="thumb" />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-amber-800 font-semibold">
                      {book.category}
                    </span>
                    {book.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F172A] text-amber-300 font-mono-meta text-[9px] uppercase">
                        <Sparkles className="w-2.5 h-2.5" /> Featured
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-mono-meta text-[9px] uppercase border border-emerald-200">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      {book.hasCustomPdf ? 'Custom PDF Protected' : 'Auto-PDF Protected'}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] truncate">
                    {book.title}
                  </h3>

                  <div className="font-mono-meta text-[11px] text-stone-500">
                    Downloads: <strong className="text-slate-900">{(book.downloadCount || 0).toLocaleString()}</strong> &bull; {book.pageCount}p
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {!book.featured && (
                      <button
                        onClick={() => handleToggleFeatured(book)}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-semibold cursor-pointer"
                      >
                        Set Featured
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(book)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-800 text-[11px] font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteBook(book)}
                      className="ml-auto p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete eBook"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: VERIFIED EMAILS LOG + 1-CLICK CSV EXPORT */}
        {activeTab === 'emails' && (
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
            <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-sm text-[#0F172A] flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-700" />
                  <span>Verified Email Downloads Log</span>
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Every row below passed disposable-email blocking &amp; 4-digit OTP verification.
                </p>
              </div>

              <a
                href="/api/download-logs/export"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>1-Click CSV / Excel Export</span>
              </a>
            </div>

            {downloadLogs.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                No verified downloads logged yet. When visitors verify OTP and download an eBook, their Email, Book Name, Traffic Source, and Date/Time appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 font-mono-meta uppercase text-stone-500 text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Verified Email ID</th>
                      <th className="py-3 px-4">Downloaded Book</th>
                      <th className="py-3 px-4">Source</th>
                      <th className="py-3 px-4">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {downloadLogs.map((log) => (
                      <tr key={log.id || log._id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-4 font-semibold text-slate-900">{log.email}</td>
                        <td className="py-3 px-4 text-stone-700">{log.bookTitle}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono-meta text-[10px] font-semibold">
                            {log.trafficSource || 'Direct'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono-meta text-stone-500">
                          {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recent'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRAFFIC SOURCE ANALYTICS & UTM LINKS */}
        {activeTab === 'traffic' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Visits by Channel */}
              <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4">
                <h3 className="font-semibold text-sm text-[#0F172A]">
                  Visitor Traffic by Channel ({trafficStats?.totalVisits || 0} Total Visits)
                </h3>
                {(!trafficStats?.visitsBySource || trafficStats.visitsBySource.length === 0) ? (
                  <p className="text-xs text-stone-500">No tracked visits recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {trafficStats.visitsBySource.map((v) => (
                      <div key={v.source} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#FAF8F5] border border-stone-100">
                        <span className="font-semibold text-slate-800">{v.source}</span>
                        <span className="font-mono-meta font-bold text-[#0F172A]">{v.count} visits</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Downloads by Channel */}
              <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4">
                <h3 className="font-semibold text-sm text-[#0F172A]">
                  Verified PDF Downloads by Source ({trafficStats?.totalVerifiedDownloads || 0} Total)
                </h3>
                {(!trafficStats?.downloadsBySource || trafficStats.downloadsBySource.length === 0) ? (
                  <p className="text-xs text-stone-500">No verified conversions recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {trafficStats.downloadsBySource.map((d) => (
                      <div key={d.source} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                        <span className="font-semibold text-emerald-950">{d.source}</span>
                        <span className="font-mono-meta font-bold text-emerald-800">{d.count} downloads</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Ready-to-Use UTM Social Links */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 space-y-4">
              <div>
                <h3 className="font-semibold text-sm text-[#0F172A]">
                  Your Ready-to-Share UTM Tracking Links
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Paste these links in your Pinterest Pins, Instagram Bio/Reels, X Bio, Threads, and YouTube descriptions to track exact clicks &amp; downloads automatically.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {UTM_LINKS.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF8F5] border border-stone-200 text-xs">
                    <div className="min-w-0">
                      <strong className="block text-slate-900">{item.label}</strong>
                      <span className="font-mono-meta text-[11px] text-stone-500 truncate block">{item.url}</span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(item.url);
                        showToast(`Copied ${item.label} tracking URL!`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:border-[#0F172A] text-xs font-semibold flex items-center gap-1 cursor-pointer flex-shrink-0"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: EMAIL DOWNLOAD RULE & GOOGLE ANALYTICS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveConfig} className="max-w-2xl bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 space-y-6 shadow-2xs">
            <div className="space-y-1">
              <h3 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                Security Rules &amp; Google Analytics
              </h3>
              <p className="text-xs text-stone-500">
                Choose how verified emails work and connect Google Analytics 4.
              </p>
            </div>

            {/* Option A vs Option B Selector */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                Email Download Rule
              </label>

              <label className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${configForm.downloadRule === 'multi' ? 'border-emerald-600 bg-emerald-50/40' : 'border-stone-200'}`}>
                <input
                  type="radio"
                  name="downloadRule"
                  value="multi"
                  checked={configForm.downloadRule === 'multi'}
                  onChange={() => setConfigForm({ ...configForm, downloadRule: 'multi' })}
                  className="mt-1"
                />
                <div className="text-xs space-y-1">
                  <strong className="text-slate-900 block">
                    Option B (Recommended): Allow multiple free eBooks per verified email
                  </strong>
                  <span className="text-stone-600 block">
                    One verified real email can download different free eBooks (each logged cleanly with daily OTP rate limits).
                  </span>
                </div>
              </label>

              <label className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${configForm.downloadRule === 'strict' ? 'border-amber-600 bg-amber-50/40' : 'border-stone-200'}`}>
                <input
                  type="radio"
                  name="downloadRule"
                  value="strict"
                  checked={configForm.downloadRule === 'strict'}
                  onChange={() => setConfigForm({ ...configForm, downloadRule: 'strict' })}
                  className="mt-1"
                />
                <div className="text-xs space-y-1">
                  <strong className="text-slate-900 block">
                    Option A (Strict): Only 1 free eBook allowed per email address
                  </strong>
                  <span className="text-stone-600 block">
                    Once an email downloads 1 free eBook, attempting another asks them to enter a new email address.
                  </span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Daily OTP Limit Per Email</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={configForm.dailyOtpLimit}
                  onChange={(e) => setConfigForm({ ...configForm, dailyOtpLimit: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Public Contact Email</label>
                <input
                  type="email"
                  value={configForm.contactEmail}
                  onChange={(e) => setConfigForm({ ...configForm, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  Google Analytics 4 Measurement ID (Optional)
                </label>
                <input
                  type="text"
                  value={configForm.gaMeasurementId}
                  onChange={(e) => setConfigForm({ ...configForm, gaMeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 font-mono-meta"
                />
                <span className="text-[11px] text-stone-400 mt-1 block">
                  Paste your GA4 ID to automatically inject Google Analytics across ratufresh.me.
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              Save Security &amp; Tracking Settings
            </button>
          </form>
        )}

      </main>

      {/* ADD / EDIT EBOOK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto no-scrollbar border border-stone-200 shadow-2xl">
            <div className="sticky top-0 z-20 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                {editingId ? 'Edit Free eBook' : 'Upload New Free eBook'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 bg-[#FAF8F5] p-6 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col items-center space-y-5">
                <span className="font-mono-meta text-[10px] uppercase tracking-widest text-stone-400">
                  Live 3D Mockup Preview
                </span>

                <Book3DCover
                  book={{
                    title: form.title || 'Your eBook Title',
                    subtitle: form.subtitle,
                    author: form.author || 'Author',
                    category: form.category,
                    coverImage: form.coverImage,
                    accentColor: form.accentColor,
                    pageCount: form.pageCount,
                    hideOverlayText: form.hideOverlayText
                  }}
                  size="modal"
                />

                <div className="w-full space-y-2 pt-2">
                  <label className="block font-mono-meta text-[10px] uppercase tracking-wider text-stone-500">
                    Theme Color
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {ACCENT_SWATCHES.map((sw) => (
                      <button
                        type="button"
                        key={sw.hex}
                        onClick={() => setForm((f) => ({ ...f, accentColor: sw.hex }))}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer ${
                          form.accentColor === sw.hex ? 'border-amber-500 scale-110' : 'border-white shadow-xs'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      >
                        {form.accentColor === sw.hex && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="w-full space-y-2.5">
                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white border border-stone-300 hover:border-[#0F172A] text-xs font-semibold text-slate-800 cursor-pointer">
                    <ImageIcon className="w-4 h-4 text-amber-700" />
                    <span>{uploadingCover ? 'Uploading to Cloudinary...' : 'Upload Cover Photo (Cloudinary)'}</span>
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>

                  <label className="flex items-center gap-2 text-[11px] font-medium text-stone-600 cursor-pointer px-1">
                    <input
                      type="checkbox"
                      checked={form.hideOverlayText}
                      onChange={(e) => setForm((f) => ({ ...f, hideOverlayText: e.target.checked }))}
                    />
                    <span>Full Graphic Cover (hide generated text overlay)</span>
                  </label>

                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingPdf ? 'Uploading PDF to Cloudinary...' : form.pdfUrl ? 'Replace Protected PDF' : 'Upload Protected PDF File'}</span>
                    <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
                  </label>
                  {form.pdfUrl && (
                    <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold text-center">
                      ✅ Protected PDF Linked ({form.fileSize || 'Ready'})
                    </div>
                  )}
                  <p className="text-[11px] text-stone-500 text-center">
                    Stored privately in Cloudinary CDN (Max 10 MB/PDF) &amp; locked behind 4-digit Email OTP.
                  </p>
                </div>
              </div>

              <div className="md:col-span-7 p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">eBook Title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Short Description</label>
                    <input
                      type="text"
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      placeholder="Short 1-line hook shown on card"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category Tag</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white"
                    >
                      {EBOOK_CATEGORIES.slice(1).map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Page Count</label>
                    <input
                      type="number"
                      value={form.pageCount}
                      onChange={(e) => setForm({ ...form, pageCount: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Overview</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                  />
                </div>

                <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                    <span>Fallback Text (Used if no PDF file uploaded)</span>
                  </div>
                  <textarea
                    rows={3}
                    value={form.chapter1Content}
                    onChange={(e) => setForm({ ...form, chapter1Content: e.target.value })}
                    placeholder="Optional text if you want auto-PDF generation..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300"
                  />
                </div>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <span>Show as Featured Book on Homepage Hero</span>
                </label>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-stone-300 font-semibold text-stone-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingPdf || uploadingCover}
                    className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-semibold shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {uploadingPdf || uploadingCover
                      ? 'Wait for Upload...'
                      : saving
                      ? 'Saving...'
                      : editingId
                      ? 'Save Changes'
                      : 'Publish Free eBook'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
