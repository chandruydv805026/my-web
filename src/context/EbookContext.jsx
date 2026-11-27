import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { FALLBACK_EBOOKS } from '../data/ebooksFallback';

const EbookContext = createContext();

export const EbookProvider = ({ children }) => {
  // Routing between Public Global Library & Creator Admin Studio (/admin or #admin)
  const [isAdminMode, setIsAdminMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      return p === '/admin' || p.startsWith('/admin/') || h === '#admin';
    }
    return false;
  });

  useEffect(() => {
    const syncRoute = () => {
      if (typeof window !== 'undefined') {
        const p = window.location.pathname.toLowerCase();
        const h = window.location.hash.toLowerCase();
        setIsAdminMode(p === '/admin' || p.startsWith('/admin/') || h === '#admin');
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateHome = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      setIsAdminMode(false);
    }
  };

  const navigateAdmin = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/admin');
      setIsAdminMode(true);
    }
  };

  // Library Data
  const [ebooks, setEbooks] = useState(FALLBACK_EBOOKS);
  const [loading, setLoading] = useState(true);

  // Filters & Discovery
  const [selectedCategory, setSelectedCategory] = useState('All Editions');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('popular');

  // Modals & Drawers
  const [selectedBook, setSelectedBook] = useState(null);
  const [readerBook, setReaderBook] = useState(null);
  const [downloadPromptBook, setDownloadPromptBook] = useState(null);
  const [isShelfOpen, setIsShelfOpen] = useState(false);

  // Reading List / Saved Shelf (Persisted locally)
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('ratufresh_saved_ebooks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ratufresh_saved_ebooks', JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  // Admin Session State
  const [adminUser, setAdminUser] = useState(null);
  const [subscribers, setSubscribers] = useState([]);

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3600);
  };

  // Fetch eBooks from MongoDB API
  const fetchEbooks = async (includeAll = false) => {
    try {
      const res = await fetch(`/api/ebooks${includeAll ? '?all=true' : ''}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.ebooks) && data.ebooks.length > 0) {
        setEbooks(data.ebooks);
      }
    } catch {
      // Keep fallback data smoothly if server offline
    } finally {
      setLoading(false);
    }
  };

  const checkAdminSession = async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      const data = await res.json();
      if (data.success && data.user && data.user.role === 'admin') {
        setAdminUser(data.user);
        fetchSubscribers();
        fetchEbooks(true);
      }
    } catch {}
  };

  const fetchSubscribers = async () => {
    try {
      const res = await fetch('/api/subscribers', { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.subscribers)) {
        setSubscribers(data.subscribers);
      }
    } catch {}
  };

  useEffect(() => {
    fetchEbooks(isAdminMode);
    if (isAdminMode) {
      checkAdminSession();
    }
  }, [isAdminMode]);

  // Filtered & Sorted Books
  const filteredEbooks = useMemo(() => {
    let list = [...ebooks].filter(b => b.published !== false);

    if (selectedCategory && selectedCategory !== 'All Editions') {
      list = list.filter(b => b.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(b =>
        (b.title || '').toLowerCase().includes(q) ||
        (b.subtitle || '').toLowerCase().includes(q) ||
        (b.author || '').toLowerCase().includes(q) ||
        (b.category || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'quickest') {
      list.sort((a, b) => (a.pageCount || 999) - (b.pageCount || 999));
    } else {
      list.sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0));
    }

    return list;
  }, [ebooks, selectedCategory, searchTerm, sortBy]);

  // Hero Spotlight Edition
  const featuredBook = useMemo(() => {
    return ebooks.find(b => b.featured && b.published !== false) || ebooks[0] || FALLBACK_EBOOKS[0];
  }, [ebooks]);

  const savedBooks = useMemo(() => {
    return ebooks.filter(b => savedIds.includes(b.id) || savedIds.includes(b.slug));
  }, [ebooks, savedIds]);

  const toggleSaveBook = (book) => {
    const key = book.id || book.slug;
    const exists = savedIds.includes(key);
    if (exists) {
      setSavedIds(prev => prev.filter(id => id !== key));
      showToast(`Removed "${book.title}" from your Reading Shelf`, 'info');
    } else {
      setSavedIds(prev => [...prev, key]);
      showToast(`Saved "${book.title}" to your Reading Shelf`);
    }
  };

  const isBookSaved = (book) => {
    if (!book) return false;
    return savedIds.includes(book.id) || savedIds.includes(book.slug);
  };

  // Trigger Genuine Instant PDF Download + Celebratory Toast + Optimistic Counter
  const triggerPdfDownload = (book) => {
    if (!book) return;
    const targetId = book.id || book._id || book.slug;

    // Optimistic count bump in UI
    setEbooks(prev =>
      prev.map(item =>
        (item.id === book.id || item.slug === book.slug)
          ? { ...item, downloadCount: (item.downloadCount || 0) + 1 }
          : item
      )
    );

    if (selectedBook && (selectedBook.id === book.id || selectedBook.slug === book.slug)) {
      setSelectedBook(prev => ({ ...prev, downloadCount: (prev.downloadCount || 0) + 1 }));
    }

    // Trigger file download cleanly via hidden anchor
    const link = document.createElement('a');
    link.href = `/api/ebooks/${encodeURIComponent(targetId)}/download`;
    const safeFilename = (book.title || 'RatuFresh-Edition')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-') + '.pdf';
    link.setAttribute('download', safeFilename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Downloading "${book.title}" PDF (Free Edition)...`);

    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.72 },
        colors: ['#0F172A', '#B45309', '#059669', '#FDE68A']
      });
    } catch {}
  };

  // Start Download (Directly triggers download + optionally shows polite email capture sheet)
  const requestFreeDownload = (book) => {
    triggerPdfDownload(book);
    setDownloadPromptBook(book);
  };

  const subscribeEmail = async ({ email, name = '', bookTitle = '', source = 'newsletter' }) => {
    const res = await fetch('/api/subscribers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, bookTitle, source })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Unable to subscribe right now.');
    }
    showToast(data.message || 'Subscribed to new free editions!');
    return data;
  };

  // Admin Authentication
  const loginAdmin = async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.success || data.user?.role !== 'admin') {
      throw new Error(data.message || 'Invalid admin credentials.');
    }
    setAdminUser(data.user);
    fetchEbooks(true);
    fetchSubscribers();
    showToast('Welcome to RatuFresh Press Studio');
    return data.user;
  };

  const logoutAdmin = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    setAdminUser(null);
    showToast('Signed out from Creator Studio', 'info');
  };

  // Total global downloads across library
  const totalDownloadsCount = useMemo(() => {
    return ebooks.reduce((sum, b) => sum + (b.downloadCount || 0), 0);
  }, [ebooks]);

  return (
    <EbookContext.Provider
      value={{
        isAdminMode,
        navigateHome,
        navigateAdmin,
        ebooks,
        setEbooks,
        filteredEbooks,
        featuredBook,
        loading,
        fetchEbooks,
        selectedCategory,
        setSelectedCategory,
        searchTerm,
        setSearchTerm,
        sortBy,
        setSortBy,
        selectedBook,
        setSelectedBook,
        readerBook,
        setReaderBook,
        downloadPromptBook,
        setDownloadPromptBook,
        isShelfOpen,
        setIsShelfOpen,
        savedBooks,
        toggleSaveBook,
        isBookSaved,
        triggerPdfDownload,
        requestFreeDownload,
        subscribeEmail,
        adminUser,
        loginAdmin,
        logoutAdmin,
        subscribers,
        fetchSubscribers,
        totalDownloadsCount,
        toast,
        showToast
      }}
    >
      {children}
    </EbookContext.Provider>
  );
};

export const useEbooks = () => useContext(EbookContext);
