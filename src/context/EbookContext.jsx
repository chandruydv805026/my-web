import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { FALLBACK_EBOOKS } from '../data/ebooksFallback';

const EbookContext = createContext();

/**
 * Resolves social/referral traffic source cleanly (Pinterest, Instagram/Reels, YouTube, X, Threads, Google, Direct)
 */
function detectTrafficAttribution() {
  if (typeof window === 'undefined') return { source: 'Direct', utmMedium: '', utmCampaign: '' };

  try {
    const saved = sessionStorage.getItem('ratufresh_utm_attribution');
    const params = new URLSearchParams(window.location.search);
    const utmSource = (params.get('utm_source') || params.get('ref') || '').toLowerCase().trim();
    const utmMedium = (params.get('utm_medium') || '').trim();
    const utmCampaign = (params.get('utm_campaign') || '').trim();
    const ref = (document.referrer || '').toLowerCase();

    let detected = '';
    const signal = `${utmSource} ${ref}`;

    if (signal.includes('pinterest') || signal.includes('pin.it')) detected = 'Pinterest';
    else if (signal.includes('instagram') || signal.includes('reels') || utmSource === 'ig') detected = 'Instagram / Reels';
    else if (signal.includes('threads.net') || utmSource === 'threads') detected = 'Threads';
    else if (signal.includes('youtube') || signal.includes('youtu.be') || utmSource === 'yt') detected = 'YouTube';
    else if (signal.includes('twitter') || signal.includes('t.co') || signal.includes('x.com') || utmSource === 'x') detected = 'X (Twitter)';
    else if (signal.includes('google.') || signal.includes('bing.') || utmSource === 'google') detected = 'Google Search';
    else if (utmSource) detected = utmSource.charAt(0).toUpperCase() + utmSource.slice(1);

    if (detected) {
      const result = { source: detected, utmMedium, utmCampaign, referrer: document.referrer || '' };
      sessionStorage.setItem('ratufresh_utm_attribution', JSON.stringify(result));
      return result;
    }

    if (saved) return JSON.parse(saved);
  } catch {}

  return { source: 'Direct', utmMedium: '', utmCampaign: '', referrer: '' };
}

export const EbookProvider = ({ children }) => {
  // Path-based Clean Page Routing ('/', '/about', '/contact', '/privacy-policy', '/terms', '/admin')
  const [currentRoute, setCurrentRoute] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      if (p === '/admin' || p.startsWith('/admin/') || h === '#admin') return '/admin';
      if (['/about', '/contact', '/privacy-policy', '/terms'].includes(p)) return p;
    }
    return '/';
  });

  useEffect(() => {
    const syncRoute = () => {
      if (typeof window !== 'undefined') {
        const p = window.location.pathname.toLowerCase();
        const h = window.location.hash.toLowerCase();
        if (p === '/admin' || p.startsWith('/admin/') || h === '#admin') setCurrentRoute('/admin');
        else if (['/about', '/contact', '/privacy-policy', '/terms'].includes(p)) setCurrentRoute(p);
        else setCurrentRoute('/');
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateTo = (route) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', route);
      setCurrentRoute(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isAdminMode = currentRoute === '/admin';

  // Catalog & Filtering State
  const [ebooks, setEbooks] = useState(FALLBACK_EBOOKS);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All Editions');
  const [searchTerm, setSearchTerm] = useState('');

  // Site Config & Traffic Attribution
  const [siteConfig, setSiteConfig] = useState({
    downloadRule: 'multi',
    dailyOtpLimit: 8,
    gaMeasurementId: '',
    contactEmail: 'hello@ratufresh.me'
  });
  const [attribution] = useState(() => detectTrafficAttribution());

  // Modals State (NO login / NO register — strictly clean OTP Download Modal & Book Info Modal)
  const [otpModalBook, setOtpModalBook] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [readerBook, setReaderBook] = useState(null);

  // Admin Session & Data
  const [adminUser, setAdminUser] = useState(null);
  const [downloadLogs, setDownloadLogs] = useState([]);
  const [trafficStats, setTrafficStats] = useState(null);

  // Toast Notifications
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3800);
  };

  // Track Visitor Landing Once Per Browser Session + Load Config/GA4
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Fetch public config (strict vs multi rule, contact email, GA4 Measurement ID)
    fetch('/api/site-config')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.config) {
          setSiteConfig(data.config);

          // Dynamically inject Google Analytics 4 if configured in Admin
          const gaId = data.config.gaMeasurementId;
          if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !document.getElementById('ga4-script')) {
            const s1 = document.createElement('script');
            s1.id = 'ga4-script';
            s1.async = true;
            s1.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
            document.head.appendChild(s1);

            const s2 = document.createElement('script');
            s2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
            document.head.appendChild(s2);
          }
        }
      })
      .catch(() => {});

    // Record visit source in MongoDB once per session (ignore /admin visits)
    const p = window.location.pathname.toLowerCase();
    if (!p.startsWith('/admin') && !sessionStorage.getItem('ratufresh_visit_tracked')) {
      sessionStorage.setItem('ratufresh_visit_tracked', '1');
      fetch('/api/track/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          source: attribution.source,
          utmMedium: attribution.utmMedium || '',
          utmCampaign: attribution.utmCampaign || '',
          referrer: document.referrer || '',
          landingPath: p
        })
      }).catch(() => {});
    }
  }, [attribution]);

  const fetchEbooks = async (includeAll = false) => {
    try {
      const res = await fetch(`/api/ebooks${includeAll ? '?all=true' : ''}`, { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.ebooks) && data.ebooks.length > 0) {
        setEbooks(data.ebooks);
      }
    } catch {
      // Fallback already populated cleanly
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminAnalytics = async () => {
    try {
      const [logsRes, statsRes] = await Promise.all([
        fetch('/api/download-logs', { credentials: 'include' }),
        fetch('/api/traffic-stats', { credentials: 'include' })
      ]);
      const logsData = await logsRes.json();
      const statsData = await statsRes.json();
      if (logsData.success) setDownloadLogs(logsData.logs || []);
      if (statsData.success) setTrafficStats(statsData);
    } catch {}
  };

  const checkAdminSession = async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      const data = await res.json();
      if (data.success && data.user && data.user.role === 'admin') {
        setAdminUser(data.user);
        fetchEbooks(true);
        fetchAdminAnalytics();
      }
    } catch {}
  };

  useEffect(() => {
    fetchEbooks(isAdminMode);
    if (isAdminMode) checkAdminSession();
  }, [isAdminMode]);

  const filteredEbooks = useMemo(() => {
    let list = [...ebooks].filter((b) => b.published !== false);

    if (selectedCategory && selectedCategory !== 'All Editions') {
      list = list.filter((b) => b.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (b) =>
          (b.title || '').toLowerCase().includes(q) ||
          (b.subtitle || '').toLowerCase().includes(q) ||
          (b.description || '').toLowerCase().includes(q) ||
          (b.category || '').toLowerCase().includes(q) ||
          (b.author || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [ebooks, selectedCategory, searchTerm]);

  const featuredBook = useMemo(() => {
    return ebooks.find((b) => b.featured && b.published !== false) || ebooks[0] || FALLBACK_EBOOKS[0];
  }, [ebooks]);

  // Open Email -> OTP Verification Gate when user clicks "Download Free PDF"
  const openDownloadGate = (book) => {
    if (!book) return;
    setSelectedBook(null);
    setReaderBook(null);
    setOtpModalBook(book);
  };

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
    fetchAdminAnalytics();
    showToast('Signed in to Admin Control Panel');
    return data.user;
  };

  const logoutAdmin = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    setAdminUser(null);
    showToast('Logged out', 'info');
  };

  return (
    <EbookContext.Provider
      value={{
        currentRoute,
        navigateTo,
        isAdminMode,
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
        siteConfig,
        setSiteConfig,
        attribution,
        otpModalBook,
        setOtpModalBook,
        openDownloadGate,
        selectedBook,
        setSelectedBook,
        readerBook,
        setReaderBook,
        adminUser,
        loginAdmin,
        logoutAdmin,
        downloadLogs,
        trafficStats,
        fetchAdminAnalytics,
        toast,
        showToast
      }}
    >
      {children}
    </EbookContext.Provider>
  );
};

export const useEbooks = () => useContext(EbookContext);
