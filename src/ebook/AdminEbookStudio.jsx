import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  Plus,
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
  chapter1Title: 'Introduction & Core Playbook',
  chapter1Content: '',
  pageCount: 96,
  fileSize: '2.4 MB',
  compareAtValue: '$24',
  featured: false
};

export default function AdminEbookStudio() {
  const {
    adminUser,
    loginAdmin,
    logoutAdmin,
    navigateHome,
    ebooks,
    fetchEbooks,
    subscribers,
    fetchSubscribers,
    totalDownloadsCount,
    showToast
  } = useEbooks();

  // Login Form State
  const [email, setEmail] = useState('admin@ratumart.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Studio UI State
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'subscribers'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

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
      <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200 p-8 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={navigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Library
            </button>
            <span className="font-mono-meta text-[10px] uppercase tracking-widest text-amber-700 font-bold">
              Creator Studio
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-amber-300 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#0F172A]">
              RatuFresh Press Studio
            </h1>
            <p className="text-xs text-stone-500">
              Sign in to upload PDF editions, customize covers, and track global reader downloads.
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
                placeholder="Enter creator password"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-[#0F172A]"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition shadow-md cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Verifying Session...' : 'Enter Creator Studio'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingId(book.id || book._id);
    const firstChap = Array.isArray(book.chapters) && book.chapters[0] ? book.chapters[0] : { title: 'Chapter 1', content: '' };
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
      chapter1Title: firstChap.title || 'Chapter 1',
      chapter1Content: firstChap.content || '',
      pageCount: book.pageCount || 96,
      fileSize: book.fileSize || '2.4 MB',
      compareAtValue: book.compareAtValue || '$24',
      featured: Boolean(book.featured)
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
        showToast('Cover image uploaded to Cloudinary!');
      } else {
        showToast(data.message || 'Cover upload failed', 'info');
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
        setForm((prev) => ({
          ...prev,
          pdfUrl: data.url,
          fileSize: data.fileSize || prev.fileSize
        }));
        showToast('PDF file uploaded cleanly!');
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
      pageCount: Number(form.pageCount) || 96,
      fileSize: form.fileSize || '2.4 MB',
      compareAtValue: form.compareAtValue || '$24',
      featured: Boolean(form.featured),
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
        showToast(editingId ? 'Edition updated successfully!' : 'New free edition published live!');
      } else {
        showToast(data.message || 'Save failed', 'info');
      }
    } catch {
      showToast('Network error saving book', 'info');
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
      showToast(`"${book.title}" is now Hero Spotlight!`);
    } catch {}
  };

  const handleDeleteBook = async (book) => {
    const id = book.id || book._id;
    if (!id || String(id).startsWith('seed-')) return;
    if (!window.confirm(`Delete "${book.title}" permanently?`)) return;
    try {
      await fetch(`/api/ebooks/${id}`, { method: 'DELETE', credentials: 'include' });
      await fetchEbooks(true);
      showToast('Edition deleted', 'info');
    } catch {}
  };

  const copyAllEmails = () => {
    const list = subscribers.map((s) => s.email).join(', ');
    navigator.clipboard.writeText(list);
    showToast(`Copied ${subscribers.length} reader emails to clipboard!`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900">
      
      {/* Studio Top Bar */}
      <header className="bg-[#0F172A] text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <div>
              <h1 className="font-serif-editorial text-xl font-semibold">
                RatuFresh <span className="text-amber-300 font-normal italic">Creator Studio</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={navigateHome}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View Live Site</span>
            </button>
            <button
              onClick={logoutAdmin}
              className="px-3.5 py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Live Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400">
              Published Editions
            </span>
            <div className="font-serif-editorial text-4xl font-bold text-[#0F172A] mt-1">
              {ebooks.length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400">
              Total Global PDF Downloads
            </span>
            <div className="font-serif-editorial text-4xl font-bold text-emerald-700 mt-1">
              {totalDownloadsCount.toLocaleString('en-US')}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-stone-400">
              Global Email Subscribers
            </span>
            <div className="font-serif-editorial text-4xl font-bold text-amber-700 mt-1">
              {subscribers.length}
            </div>
          </div>
        </div>

        {/* Navigation Tabs & Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('books')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                activeTab === 'books'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-stone-600 border border-stone-200'
              }`}
            >
              eBook Library ({ebooks.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('subscribers');
                fetchSubscribers();
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                activeTab === 'subscribers'
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-stone-600 border border-stone-200'
              }`}
            >
              Subscribers &amp; Leads ({subscribers.length})
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Free eBook</span>
          </button>
        </div>

        {/* TAB 1: EBOOK LIST */}
        {activeTab === 'books' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ebooks.map((book) => (
              <div
                key={book.id || book.slug}
                className="bg-white p-5 rounded-2xl border border-stone-200 flex gap-5 items-center shadow-2xs"
              >
                <Book3DCover book={book} size="thumb" />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-meta text-[10px] uppercase tracking-wider text-amber-800 font-semibold">
                      {book.category}
                    </span>
                    {book.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0F172A] text-amber-300 font-mono-meta text-[9px] uppercase">
                        <Sparkles className="w-2.5 h-2.5" /> Hero Spotlight
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-editorial text-xl font-semibold text-[#0F172A] truncate">
                    {book.title}
                  </h3>

                  <div className="font-mono-meta text-[11px] text-stone-500">
                    By {book.author} &bull; {book.pageCount}p &bull; {(book.downloadCount || 0).toLocaleString()} downloads
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {!book.featured && (
                      <button
                        onClick={() => handleToggleFeatured(book)}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-semibold cursor-pointer"
                      >
                        Set Hero Spotlight
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(book)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-800 text-[11px] font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <a
                      href={`/api/ebooks/${encodeURIComponent(book.id || book.slug)}/download`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold"
                    >
                      <Download className="w-3 h-3" /> Test PDF
                    </a>
                    <button
                      onClick={() => handleDeleteBook(book)}
                      className="ml-auto p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs">
            <div className="p-5 border-b border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-700" />
                <h3 className="font-semibold text-sm text-[#0F172A]">
                  Captured International Reader Emails
                </h3>
              </div>
              {subscribers.length > 0 && (
                <button
                  onClick={copyAllEmails}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy All Emails
                </button>
              )}
            </div>

            {subscribers.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                No email subscribers yet. When readers subscribe or request updates after downloading a free book, they will appear right here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 font-mono-meta uppercase text-stone-500 text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Source</th>
                      <th className="py-3 px-4">Downloaded Books</th>
                      <th className="py-3 px-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {subscribers.map((sub) => (
                      <tr key={sub.id || sub._id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-4 font-semibold text-slate-900">{sub.email}</td>
                        <td className="py-3 px-4 font-mono-meta text-amber-800">{sub.source}</td>
                        <td className="py-3 px-4 text-stone-600">
                          {Array.isArray(sub.downloadedBooks) && sub.downloadedBooks.length > 0
                            ? sub.downloadedBooks.join(', ')
                            : 'Newsletter Signup'}
                        </td>
                        <td className="py-3 px-4 font-mono-meta text-stone-400">
                          {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : 'Today'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* PUBLISH / EDIT EBOOK COMPOSER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto no-scrollbar border border-stone-200 shadow-2xl">
            <div className="sticky top-0 z-20 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#0F172A]">
                {editingId ? 'Edit Digital Edition' : 'Publish New Free eBook'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="grid grid-cols-1 md:grid-cols-12">
              
              {/* Left Live 3D Book Cover Preview & Uploads */}
              <div className="md:col-span-5 bg-[#FAF8F5] p-6 border-b md:border-b-0 md:border-r border-stone-200 flex flex-col items-center space-y-5">
                <span className="font-mono-meta text-[10px] uppercase tracking-widest text-stone-400">
                  Live 3D Cover Preview
                </span>

                <Book3DCover
                  book={{
                    title: form.title || 'Your Book Title',
                    subtitle: form.subtitle,
                    author: form.author || 'Author Name',
                    category: form.category,
                    coverImage: form.coverImage,
                    accentColor: form.accentColor,
                    pageCount: form.pageCount
                  }}
                  size="modal"
                />

                {/* Accent Spine Swatches */}
                <div className="w-full space-y-2 pt-2">
                  <label className="block font-mono-meta text-[10px] uppercase tracking-wider text-stone-500">
                    Hardcover Theme Color
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {ACCENT_SWATCHES.map((sw) => (
                      <button
                        type="button"
                        key={sw.hex}
                        onClick={() => setForm((f) => ({ ...f, accentColor: sw.hex }))}
                        title={sw.name}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition ${
                          form.accentColor === sw.hex ? 'border-amber-500 scale-110' : 'border-white shadow-xs'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      >
                        {form.accentColor === sw.hex && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cover Image Upload Button */}
                <div className="w-full space-y-2">
                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-800 cursor-pointer transition">
                    <ImageIcon className="w-4 h-4 text-amber-700" />
                    <span>{uploadingCover ? 'Uploading Cover...' : 'Upload Background Cover Art'}</span>
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>

                  {/* Actual PDF File Upload Button */}
                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingPdf ? 'Uploading PDF...' : form.pdfUrl ? 'Replace Uploaded PDF' : 'Upload Custom PDF File'}</span>
                    <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
                  </label>
                  <p className="text-[11px] text-stone-500 leading-relaxed text-center">
                    {form.pdfUrl
                      ? 'Custom PDF linked! Readers will download your uploaded file.'
                      : 'Optional: If you leave PDF empty, RatuFresh Studio automatically generates a formatted PDF from your book content.'}
                  </p>
                </div>
              </div>

              {/* Right Fields */}
              <div className="md:col-span-7 p-6 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Book Title *</label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="e.g. The AI Leverage Handbook"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Subtitle</label>
                    <input
                      type="text"
                      value={form.subtitle}
                      onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                      placeholder="Concise subtitle shown below title"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Author Name</label>
                    <input
                      type="text"
                      value={form.author}
                      onChange={(e) => setForm({ ...form, author: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 bg-white"
                    >
                      {EBOOK_CATEGORIES.slice(1).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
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

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Original Value (Crossed out)</label>
                    <input
                      type="text"
                      value={form.compareAtValue}
                      onChange={(e) => setForm({ ...form, compareAtValue: e.target.value })}
                      placeholder="$24"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Editorial Overview (Synopsis)</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Write a compelling overview for global readers..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Key Takeaways (One per line)</label>
                  <textarea
                    rows={3}
                    value={form.keyTakeawaysText}
                    onChange={(e) => setForm({ ...form, keyTakeawaysText: e.target.value })}
                    placeholder="First key principle&#10;Second key insight"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300"
                  />
                </div>

                <div className="bg-stone-50 p-3.5 rounded-2xl border border-stone-200 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                    <span>Online Reader &amp; Auto-PDF Content</span>
                  </div>
                  <input
                    type="text"
                    value={form.chapter1Title}
                    onChange={(e) => setForm({ ...form, chapter1Title: e.target.value })}
                    placeholder="Chapter 1 Title"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300"
                  />
                  <textarea
                    rows={4}
                    value={form.chapter1Content}
                    onChange={(e) => setForm({ ...form, chapter1Content: e.target.value })}
                    placeholder="Paste your chapter text here so readers can read online and download as PDF..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300"
                  />
                </div>

                <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-[#0F172A]"
                  />
                  <span>Feature this book in the Homepage Hero Spotlight</span>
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
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-semibold shadow-md cursor-pointer disabled:opacity-60"
                  >
                    {saving ? 'Publishing...' : editingId ? 'Save Changes' : 'Publish Free Edition'}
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
