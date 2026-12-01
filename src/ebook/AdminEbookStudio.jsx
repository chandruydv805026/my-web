import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Copy,
  Edit3,
  FileSpreadsheet,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import { useEbooks } from '../context/EbookContext';
import { EBOOK_CATEGORIES } from '../data/ebooksFallback';

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  author: '',
  category: 'Self-Mastery',
  price: '$9',
  compareAtValue: '',
  buyUrl: '',
  coverImage: '',
  pdfUrl: '',
  description: '',
  pageCount: 50,
  fileSize: '',
  featured: false,
  hideOverlayText: true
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
    navigateBackHome,
    registerAdminBackHandler,
    pushHistoryLayer,
    closeHistoryLayer,
    ebooks,
    fetchEbooks,
    downloadLogs,
    trafficStats,
    fetchAdminAnalytics,
    siteConfig,
    setSiteConfig,
    showToast
  } = useEbooks();

  // Clean Password-First Admin Login
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard UI State
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'emails' | 'traffic' | 'apikeys' | 'settings'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  // Bot API Key Manager State
  const [botKeys, setBotKeys] = useState([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [creatingKey, setCreatingKey] = useState(false);
  const [revealedKey, setRevealedKey] = useState('');
  const [loadingKeys, setLoadingKeys] = useState(false);

  // Settings State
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

  // Support browser/device Back inside Admin: close Book modal first, then sub-tab -> My eBooks
  useEffect(() => {
    return registerAdminBackHandler(() => {
      if (isModalOpen) {
        setIsModalOpen(false);
        return true;
      }
      if (activeTab !== 'books') {
        setActiveTab('books');
        return true;
      }
      return false;
    });
  }, [isModalOpen, activeTab, registerAdminBackHandler]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      await loginAdmin('admin@ratufresh.me', password);
    } catch (err) {
      setAuthError(err.message || 'Incorrect password. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-stone-200 p-7 space-y-6">
          <button
            onClick={navigateBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
          </button>

          <div className="space-y-1.5">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Admin Login
            </h1>
            <p className="text-xs text-stone-500">
              Enter your admin password to manage eBooks, emails, and traffic stats.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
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
    const alreadyOpen = typeof window !== 'undefined' && window.history.state?.rfLayer === 'admin-modal';
    pushHistoryLayer('admin-modal', { replace: alreadyOpen });
    setIsModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingId(book.id || book._id);
    setForm({
      title: book.title || '',
      subtitle: book.subtitle || '',
      author: book.author || '',
      category: book.category || 'Self-Mastery',
      price: book.price || '',
      compareAtValue: book.compareAtValue || '',
      buyUrl: book.buyUrl || '',
      coverImage: book.coverImage || '',
      pdfUrl: book.pdfUrl || '',
      description: book.description || '',
      pageCount: book.pageCount || 50,
      fileSize: book.fileSize || '',
      featured: Boolean(book.featured),
      hideOverlayText: Boolean(book.hideOverlayText)
    });
    const alreadyOpen = typeof window !== 'undefined' && window.history.state?.rfLayer === 'admin-modal';
    pushHistoryLayer('admin-modal', { replace: alreadyOpen });
    setIsModalOpen(true);
  };

  const closeBookModal = () => {
    closeHistoryLayer('admin-modal', () => setIsModalOpen(false));
  };

  const fetchBotKeys = async () => {
    setLoadingKeys(true);
    try {
      const res = await fetch('/api/admin-keys', { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.keys)) {
        setBotKeys(data.keys);
      }
    } catch {}
    finally {
      setLoadingKeys(false);
    }
  };

  const handleCreateBotKey = async (e) => {
    e.preventDefault();
    setCreatingKey(true);
    try {
      const res = await fetch('/api/admin-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: newKeyName.trim() || 'Auto Publisher Bot' })
      });
      const data = await res.json();
      if (data.success && data.apiKey) {
        setRevealedKey(data.apiKey);
        setNewKeyName('');
        await fetchBotKeys();
        showToast('New Bot API Key created! Copy and store it safely.');
      } else {
        showToast(data.message || 'Could not create API key', 'info');
      }
    } catch {
      showToast('Failed to create API key', 'info');
    } finally {
      setCreatingKey(false);
    }
  };

  const handleRevokeBotKey = async (keyItem) => {
    if (!window.confirm(`Revoke API key "${keyItem.name}" (${keyItem.keyPrefix})? Any bot using it will stop working immediately.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin-keys/${keyItem.id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        await fetchBotKeys();
        showToast('API key revoked cleanly', 'info');
      }
    } catch {
      showToast('Failed to revoke API key', 'info');
    }
  };

  const switchAdminTab = (tabId) => {
    if (tabId === 'books') {
      if (typeof window !== 'undefined' && window.history.state?.rfLayer === 'admin-tab') {
        closeHistoryLayer('admin-tab', () => setActiveTab('books'));
      } else {
        setActiveTab('books');
      }
      return;
    }

    const alreadySubTab = typeof window !== 'undefined' && window.history.state?.rfLayer === 'admin-tab';
    pushHistoryLayer('admin-tab', { replace: alreadySubTab });
    setActiveTab(tabId);
    if (tabId === 'apikeys') fetchBotKeys();
    else fetchAdminAnalytics();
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
        showToast('Cover image uploaded!');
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
      showToast(`File is ${mb} MB. Max 10 MB allowed per PDF — compress it first.`, 'info');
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
        showToast(`PDF uploaded (${data.fileSize})!`);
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
      author: form.author.trim() || 'RatuFresh',
      category: form.category,
      coverImage:
        form.coverImage ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=900&auto=format&fit=crop&q=85',
      pdfUrl: form.pdfUrl.trim(),
      price: form.price.trim(),
      compareAtValue: form.compareAtValue.trim(),
      buyUrl: form.buyUrl.trim(),
      description: form.description.trim() || form.subtitle.trim(),
      pageCount: Number(form.pageCount) || 50,
      fileSize: form.fileSize || '2.0 MB',
      featured: Boolean(form.featured),
      hideOverlayText: Boolean(form.hideOverlayText),
      isFree: false,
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
        closeBookModal();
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
      showToast(`"${book.title}" set as Featured!`);
    } catch {}
  };

  const handleDeleteBook = async (book) => {
    const id = book.id || book._id;
    if (!id || String(id).startsWith('seed-')) return;
    if (!window.confirm(`Delete "${book.title}" permanently?`)) return;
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
        showToast('Settings saved!');
      }
    } catch {
      showToast('Failed to save settings', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Clean Simple White Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold text-base sm:text-lg text-slate-900">
              RatuFresh Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigateTo('/')}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View Website</span>
            </button>
            <button
              onClick={logoutAdmin}
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-700 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        
        {/* Clean Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-500">Total eBooks</span>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {ebooks.length}
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-500">Total Downloads</span>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-700 mt-1">
              {totalBookDownloads.toLocaleString()}
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-500">Verified Emails</span>
            <div className="text-2xl sm:text-3xl font-bold text-blue-700 mt-1">
              {uniqueEmailsCount}
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-500">Site Visitors</span>
            <div className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {(trafficStats?.totalVisits || 0).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Clean Tabs & Add eBook Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'books', label: 'My eBooks', icon: BookOpen },
              { id: 'emails', label: 'Email List', icon: Mail },
              { id: 'traffic', label: 'Traffic Stats', icon: BarChart3 },
              { id: 'apikeys', label: 'API Keys', icon: KeyRound },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchAdminTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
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
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New eBook</span>
          </button>
        </div>

        {/* TAB 1: CLEAN EBOOKS LIST */}
        {activeTab === 'books' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {ebooks.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No eBooks yet. Click &ldquo;Add New eBook&rdquo; to upload your first PDF.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {ebooks.map((book) => (
                  <div
                    key={book.id || book.slug}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={book.coverImage || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=200'}
                        alt={book.title}
                        className="w-12 h-16 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                            {book.category}
                          </span>
                          {book.price && (
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {book.price}
                            </span>
                          )}
                          {book.buyUrl && (
                            <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              Direct Checkout
                            </span>
                          )}
                          {book.featured && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Featured
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                          {book.title}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {book.pageCount || 50} pages &bull; {(book.downloadCount || 0).toLocaleString()} downloads
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!book.featured && (
                        <button
                          onClick={() => handleToggleFeatured(book)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Make Featured
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(book)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Delete eBook"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: VERIFIED EMAIL LIST + CSV EXPORT */}
        {activeTab === 'emails' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Verified Email Downloads ({downloadLogs.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All real email addresses verified with 4-digit OTP.
                </p>
              </div>

              <a
                href="/api/download-logs/export"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export CSV / Excel</span>
              </a>
            </div>

            {downloadLogs.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No verified downloads yet. When visitors enter their email &amp; OTP to download a PDF, their details will show up here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Downloaded eBook</th>
                      <th className="py-3 px-4">Traffic Source</th>
                      <th className="py-3 px-4">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {downloadLogs.map((log) => (
                      <tr key={log.id || log._id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-semibold text-slate-900">{log.email}</td>
                        <td className="py-3 px-4 text-slate-700">{log.bookTitle}</td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                            {log.trafficSource || 'Direct'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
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

        {/* TAB 3: TRAFFIC SOURCES */}
        {activeTab === 'traffic' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-sm text-slate-900">
                  Visits by Platform ({trafficStats?.totalVisits || 0} Total)
                </h3>
                {(!trafficStats?.visitsBySource || trafficStats.visitsBySource.length === 0) ? (
                  <p className="text-xs text-slate-500">No tracked visits recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {trafficStats.visitsBySource.map((v) => (
                      <div key={v.source} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-slate-800">{v.source}</span>
                        <span className="font-bold text-slate-900">{v.count} visits</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-sm text-slate-900">
                  Downloads by Platform ({trafficStats?.totalVerifiedDownloads || 0} Total)
                </h3>
                {(!trafficStats?.downloadsBySource || trafficStats.downloadsBySource.length === 0) ? (
                  <p className="text-xs text-slate-500">No verified downloads yet.</p>
                ) : (
                  <div className="space-y-2">
                    {trafficStats.downloadsBySource.map((d) => (
                      <div key={d.source} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-emerald-50 border border-emerald-100">
                        <span className="font-semibold text-emerald-950">{d.source}</span>
                        <span className="font-bold text-emerald-700">{d.count} downloads</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
              <h3 className="font-bold text-sm text-slate-900">Tracking Links for Social Media</h3>
              <p className="text-xs text-slate-500">
                Use these links in your Pinterest, Reels, X, Threads, and YouTube bio to track visitors automatically.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {UTM_LINKS.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <div className="min-w-0">
                      <strong className="block text-slate-900">{item.label}</strong>
                      <span className="text-[11px] text-slate-500 truncate block">{item.url}</span>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(item.url);
                        showToast(`Copied ${item.label} link!`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1 cursor-pointer flex-shrink-0"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BOT API KEYS MANAGER */}
        {activeTab === 'apikeys' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-700" />
                    <span>Bot Admin API Keys (Full Admin Access)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Create a secret key so your bot can automatically upload PDFs, add books, edit titles, or delete editions over HTTPS.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start">
                  <ShieldCheck className="w-3.5 h-3.5" /> SHA-256 Hashed Storage
                </span>
              </div>

              {revealedKey && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-900">
                      Copy your new Bot API Key now — it will never be shown again!
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealedKey('')}
                      className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-200 font-mono text-xs text-slate-900 break-all select-all">
                      {revealedKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(revealedKey);
                        showToast('Bot API key copied!');
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Key
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateBotKey} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Bot name (e.g. Auto Publisher Bot)"
                  maxLength={80}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-slate-900"
                />
                <button
                  type="submit"
                  disabled={creatingKey}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>{creatingKey ? 'Generating...' : 'Generate API Key'}</span>
                </button>
              </form>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                {loadingKeys ? (
                  <div className="p-6 text-center text-xs text-slate-500">Loading API keys...</div>
                ) : botKeys.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No Bot API keys created yet. Generate one above to connect your automation bot.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {botKeys.map((k) => (
                      <div key={k.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900">{k.name}</span>
                            <code className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-mono text-slate-700">
                              {k.keyPrefix}
                            </code>
                          </div>
                          <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                            <span>Calls: <strong>{k.usageCount || 0}</strong></span>
                            <span>Last used: {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : 'Never'}</span>
                            {k.lastUsedIp && <span>IP: {k.lastUsedIp}</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRevokeBotKey(k)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer self-start sm:self-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">How Your Bot Uses This Key</h3>
              <p className="text-xs text-slate-500">
                Send header <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">Authorization: Bearer rf_bot_...</code> (or <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">X-API-Key</code>) over HTTPS. For safety, bot keys can manage eBooks, files, analytics, and settings — but cannot create or revoke other API keys.
              </p>
              <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-[11px] overflow-x-auto leading-relaxed">
{`# 1. Verify bot key
GET  https://ratufresh.me/api/bot/me

# 2. Upload Cover & PDF (multipart/form-data field: "file")
POST https://ratufresh.me/api/ebooks/upload-cover
POST https://ratufresh.me/api/ebooks/upload-pdf

# 3. Create / Edit / Delete eBook
GET    https://ratufresh.me/api/ebooks?all=true
POST   https://ratufresh.me/api/ebooks
PATCH  https://ratufresh.me/api/ebooks/<BOOK_ID>
DELETE https://ratufresh.me/api/ebooks/<BOOK_ID>`}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 5: CLEAN SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveConfig} className="max-w-xl bg-white p-6 rounded-xl border border-slate-200 space-y-5">
            <h3 className="font-bold text-base text-slate-900">Download Rules &amp; Analytics</h3>

            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">Email Download Rule</label>

              <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${configForm.downloadRule === 'multi' ? 'border-emerald-600 bg-emerald-50/40' : 'border-slate-200'}`}>
                <input
                  type="radio"
                  name="downloadRule"
                  value="multi"
                  checked={configForm.downloadRule === 'multi'}
                  onChange={() => setConfigForm({ ...configForm, downloadRule: 'multi' })}
                  className="mt-1"
                />
                <div className="text-xs space-y-0.5">
                  <strong className="text-slate-900 block">Allow Multiple Editions per Email (Recommended)</strong>
                  <span className="text-slate-500 block">One verified email can unlock different editions (within daily OTP limit).</span>
                </div>
              </label>

              <label className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${configForm.downloadRule === 'strict' ? 'border-amber-600 bg-amber-50/40' : 'border-slate-200'}`}>
                <input
                  type="radio"
                  name="downloadRule"
                  value="strict"
                  checked={configForm.downloadRule === 'strict'}
                  onChange={() => setConfigForm({ ...configForm, downloadRule: 'strict' })}
                  className="mt-1"
                />
                <div className="text-xs space-y-0.5">
                  <strong className="text-slate-900 block">Strict Mode: 1 Edition per Email Only</strong>
                  <span className="text-slate-500 block">Each email can unlock only 1 direct PDF edition total.</span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Daily OTP Limit per Email</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={configForm.dailyOtpLimit}
                  onChange={(e) => setConfigForm({ ...configForm, dailyOtpLimit: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  value={configForm.contactEmail}
                  onChange={(e) => setConfigForm({ ...configForm, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Google Analytics ID (Optional)</label>
                <input
                  type="text"
                  value={configForm.gaMeasurementId}
                  onChange={(e) => setConfigForm({ ...configForm, gaMeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        )}

      </main>

      {/* CLEAN & NORMAL ADD / EDIT EBOOK MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-6"
          onClick={closeBookModal}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit eBook' : 'Add New eBook'}
              </h2>
              <button
                type="button"
                onClick={closeBookModal}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Book Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Digital Marketing Guide"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Short Description</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="1-2 line summary shown on the book card"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    {EBOOK_CATEGORIES.slice(1).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Author (Optional)</label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="RatuFresh"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Pages</label>
                  <input
                    type="number"
                    min={1}
                    value={form.pageCount}
                    onChange={(e) => setForm({ ...form, pageCount: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              {/* Price & Direct Buy Link Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-emerald-50/50 border border-emerald-200/80 p-3.5 rounded-xl">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Selling Price *</label>
                  <input
                    type="text"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. $9 or ₹199"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Old Price (Optional)</label>
                  <input
                    type="text"
                    value={form.compareAtValue}
                    onChange={(e) => setForm({ ...form, compareAtValue: e.target.value })}
                    placeholder="e.g. $24"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Buy Now Link (Gumroad / Checkout)</label>
                  <input
                    type="url"
                    value={form.buyUrl}
                    onChange={(e) => setForm({ ...form, buyUrl: e.target.value })}
                    placeholder="https://ebooks369.gumroad.com/l/..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Clean Upload Section: Cover Image + PDF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                  <span className="font-semibold text-slate-800 block">Cover Photo</span>
                  {form.coverImage && (
                    <img
                      src={form.coverImage}
                      alt="Cover Preview"
                      className="w-20 h-26 object-cover rounded-lg border border-slate-200"
                    />
                  )}
                  <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-white border border-slate-300 hover:border-slate-900 text-xs font-semibold text-slate-800 cursor-pointer">
                    <ImageIcon className="w-4 h-4 text-blue-600" />
                    <span>{uploadingCover ? 'Uploading...' : form.coverImage ? 'Change Cover' : 'Upload Cover'}</span>
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hideOverlayText}
                      onChange={(e) => setForm({ ...form, hideOverlayText: e.target.checked })}
                    />
                    <span>Cover image already has title text</span>
                  </label>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 flex flex-col justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 block mb-1">PDF File (Max 10 MB)</span>
                    <p className="text-[11px] text-slate-500">
                      Stored safely in Cloudinary &amp; unlocked only after email OTP.
                    </p>
                  </div>

                  {form.pdfUrl && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>PDF Uploaded ({form.fileSize || 'Ready'})</span>
                    </div>
                  )}

                  <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingPdf ? 'Uploading PDF...' : form.pdfUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                    <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Overview (Optional)</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Write what readers will learn inside this eBook..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Feature this book on the homepage banner</span>
              </label>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeBookModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPdf || uploadingCover}
                  className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  {uploadingPdf || uploadingCover
                    ? 'Uploading file...'
                    : saving
                    ? 'Saving...'
                    : editingId
                    ? 'Save Changes'
                    : 'Publish eBook'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
