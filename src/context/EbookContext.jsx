import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';

const EbookContext = createContext();

function resolveRouteFromLocation() {
  if (typeof window === 'undefined') return '/';
  const p = window.location.pathname.toLowerCase();
  const h = window.location.hash.toLowerCase();
  if (p === '/admin' || p.startsWith('/admin/') || h === '#admin') return '/admin';
  if (['/about', '/contact', '/privacy-policy', '/terms'].includes(p)) return p;
  return '/';
}

function getCurrentUrlPath() {
  if (typeof window === 'undefined') return '/';
  return `${window.location.pathname}${window.location.search}${window.location.hash}` || '/';
}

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
  const [currentRoute, setCurrentRoute] = useState(() => resolveRouteFromLocation());

  const isAdminMode = currentRoute === '/admin';

  // Catalog & Filtering State (strictly real MongoDB ebooks — never resurrect sample items)
  const [ebooks, setEbooks] = useState([]);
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
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3800);
  }, []);

  // Navigation & Hardware Back Button Guard Refs
  const expectedPopLayerRef = useRef(null);
  const lastExitPressRef = useRef(0);
  const internalRouteDepthRef = useRef(0);
  const otpBackHandlerRef = useRef(null);
  const adminBackHandlerRef = useRef(null);
  const stateRef = useRef({
    currentRoute,
    otpModalBook,
    selectedBook,
    readerBook,
    selectedCategory,
    searchTerm
  });
  stateRef.current = {
    currentRoute,
    otpModalBook,
    selectedBook,
    readerBook,
    selectedCategory,
    searchTerm
  };

  const pushHistoryLayer = useCallback((layer, options = {}) => {
    if (typeof window === 'undefined') return;
    const { replace = false, route } = options;
    const targetRoute = route || stateRef.current.currentRoute || '/';
    const urlPath = route || getCurrentUrlPath();
    const nextState = { rfGuard: true, rfLayer: layer || null, rfRoute: targetRoute };
    try {
      // Ensure rfRoot always sits behind the active guard layer so Back never exits unintentionally
      if (!window.history.state || (!window.history.state.rfRoot && !window.history.state.rfGuard)) {
        window.history.replaceState({ rfRoot: true, rfRoute: targetRoute }, '', urlPath);
        window.history.pushState({ rfGuard: true, rfRoute: targetRoute }, '', urlPath);
      }
      if (replace) {
        window.history.replaceState(nextState, '', urlPath);
      } else {
        window.history.pushState(nextState, '', urlPath);
      }
    } catch {}
  }, []);

  const closeHistoryLayer = useCallback((layer, onClear) => {
    if (typeof onClear === 'function') onClear();
    if (typeof window === 'undefined') return;
    try {
      if (window.history.state?.rfLayer === layer) {
        expectedPopLayerRef.current = { layer, ts: Date.now() };
        window.history.back();
      }
    } catch {}
  }, []);

  // Lock background page scroll cleanly while a storefront modal is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = (selectedBook || otpModalBook || readerBook) ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedBook, otpModalBook, readerBook]);

  // Arm history Root + User-Activated Guard & Handle Back/Forward Navigation Cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initialRoute = resolveRouteFromLocation();
    try {
      if (!window.history.state || (!window.history.state.rfRoot && !window.history.state.rfGuard)) {
        window.history.replaceState({ rfRoot: true, rfRoute: initialRoute }, '', getCurrentUrlPath());
      }
    } catch {}

    // Guarantee a real user-activated guard entry sits on top of rfRoot so Android/Chrome never skips it
    const armGuardOnUserGesture = () => {
      try {
        if (!window.history.state || window.history.state.rfRoot) {
          window.history.pushState(
            { rfGuard: true, rfRoute: stateRef.current.currentRoute },
            '',
            getCurrentUrlPath()
          );
        }
      } catch {}
    };

    window.addEventListener('pointerdown', armGuardOnUserGesture, { capture: true, passive: true });
    window.addEventListener('keydown', armGuardOnUserGesture, { capture: true, passive: true });

    const handleHashChange = () => {
      const next = resolveRouteFromLocation();
      if (next !== stateRef.current.currentRoute) {
        setCurrentRoute(next);
      }
    };

    const handlePopState = (event) => {
      // 1. Skip self-triggered history.back() when user clicked UI Close ('X') / Cancel
      const exp = expectedPopLayerRef.current;
      if (exp && Date.now() - exp.ts < 450) {
        expectedPopLayerRef.current = null;
        return;
      }

      const s = stateRef.current;
      const nextRoute = resolveRouteFromLocation();

      // 2. Real URL route back/forward transition (e.g. /about -> /, /admin -> /, or Forward)
      if (nextRoute !== s.currentRoute) {
        setOtpModalBook(null);
        setSelectedBook(null);
        setReaderBook(null);
        setCurrentRoute(nextRoute);
        internalRouteDepthRef.current = Math.max(0, internalRouteDepthRef.current - 1);
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }

      const ensureGuardAfterRootPop = (routeForGuard = s.currentRoute || '/') => {
        if (event.state?.rfRoot) {
          try {
            window.history.pushState(
              { rfGuard: true, rfRoute: routeForGuard },
              '',
              getCurrentUrlPath()
            );
          } catch {}
        }
      };

      // 3. OTP Download Modal open (Step Back: OTP code -> Email step -> Close modal)
      if (s.otpModalBook) {
        if (otpBackHandlerRef.current && otpBackHandlerRef.current()) {
          try {
            window.history.pushState(
              { rfGuard: true, rfLayer: 'otp', rfRoute: s.currentRoute },
              '',
              getCurrentUrlPath()
            );
          } catch {}
          return;
        }
        setOtpModalBook(null);
        ensureGuardAfterRootPop();
        return;
      }

      // 4. Book Detail Modal open -> Close cleanly without exiting site
      if (s.selectedBook) {
        setSelectedBook(null);
        ensureGuardAfterRootPop();
        return;
      }

      // 5. Reader Modal open -> Close cleanly
      if (s.readerBook) {
        setReaderBook(null);
        ensureGuardAfterRootPop();
        return;
      }

      // 6. Admin Panel internal layers (Add/Edit modal or Sub-tab -> 'books' tab)
      if (s.currentRoute === '/admin' && adminBackHandlerRef.current && adminBackHandlerRef.current()) {
        ensureGuardAfterRootPop('/admin');
        return;
      }

      // 7. Opened /about, /contact, /privacy-policy, /terms, or /admin directly & pressed Back
      // Replace root with '/' and push guard so user lands cleanly on Homepage Library
      if (s.currentRoute !== '/') {
        try {
          window.history.replaceState({ rfRoot: true, rfRoute: '/' }, '', '/');
          window.history.pushState({ rfGuard: true, rfRoute: '/' }, '', '/');
        } catch {}
        setCurrentRoute('/');
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }

      // 8. Active search filter on Homepage -> Clear search
      if (s.searchTerm && s.searchTerm.trim() !== '') {
        setSearchTerm('');
        ensureGuardAfterRootPop('/');
        return;
      }

      // 9. Active category filter on Homepage -> Reset to All Editions
      if (s.selectedCategory && s.selectedCategory !== 'All Editions') {
        setSelectedCategory('All Editions');
        ensureGuardAfterRootPop('/');
        return;
      }

      // 10. Root Homepage accidental exit protection (Double Back within 2.5s to exit)
      if (event.state?.rfRoot) {
        const now = Date.now();
        if (now - lastExitPressRef.current < 2500) {
          window.history.back();
        } else {
          lastExitPressRef.current = now;
          showToast('Press Back again to exit RatuFresh', 'info');
          try {
            window.history.pushState({ rfGuard: true, rfRoute: '/' }, '', getCurrentUrlPath());
          } catch {}
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('pointerdown', armGuardOnUserGesture, { capture: true });
      window.removeEventListener('keydown', armGuardOnUserGesture, { capture: true });
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [showToast]);

  const navigateTo = useCallback((route) => {
    if (typeof window === 'undefined') return;
    setOtpModalBook(null);
    setSelectedBook(null);
    setReaderBook(null);

    if (stateRef.current.currentRoute === route) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      if (!window.history.state || window.history.state.rfRoot) {
        window.history.pushState(
          { rfGuard: true, rfRoute: stateRef.current.currentRoute },
          '',
          getCurrentUrlPath()
        );
      }
      window.history.pushState({ rfGuard: true, rfRoute: route }, '', route);
    } catch {}

    internalRouteDepthRef.current += 1;
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const navigateBackHome = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (internalRouteDepthRef.current === 1 && window.history.length > 1) {
      window.history.back();
    } else {
      navigateTo('/');
    }
  }, [navigateTo]);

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
      if (data.success && Array.isArray(data.ebooks)) {
        setEbooks(data.ebooks);
      }
    } catch {
      // Keep current catalog state cleanly on transient error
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
    return ebooks.find((b) => b.featured && b.published !== false) || ebooks.find((b) => b.published !== false) || null;
  }, [ebooks]);

  const openBookDetails = useCallback((book) => {
    if (!book) return;
    setOtpModalBook(null);
    setReaderBook(null);
    const alreadyBook = typeof window !== 'undefined' && window.history.state?.rfLayer === 'book';
    pushHistoryLayer('book', { replace: alreadyBook });
    setSelectedBook(book);
  }, [pushHistoryLayer]);

  const closeBookDetails = useCallback(() => {
    closeHistoryLayer('book', () => setSelectedBook(null));
  }, [closeHistoryLayer]);

  // Open Email -> OTP Verification Gate when user clicks "Download Free PDF"
  const openDownloadGate = useCallback((book) => {
    if (!book) return;
    const fromBookOrOtp =
      typeof window !== 'undefined' &&
      (window.history.state?.rfLayer === 'book' || window.history.state?.rfLayer === 'otp');
    pushHistoryLayer('otp', { replace: fromBookOrOtp });
    setSelectedBook(null);
    setReaderBook(null);
    setOtpModalBook(book);
  }, [pushHistoryLayer]);

  const closeDownloadGate = useCallback(() => {
    closeHistoryLayer('otp', () => setOtpModalBook(null));
  }, [closeHistoryLayer]);

  const selectCategory = useCallback((cat) => {
    if (!cat || cat === 'All Editions') {
      if (typeof window !== 'undefined' && window.history.state?.rfLayer === 'category') {
        closeHistoryLayer('category', () => setSelectedCategory('All Editions'));
      } else {
        setSelectedCategory('All Editions');
      }
      return;
    }

    const alreadyFiltered = typeof window !== 'undefined' && window.history.state?.rfLayer === 'category';
    pushHistoryLayer('category', { replace: alreadyFiltered });
    setSelectedCategory(cat);
  }, [closeHistoryLayer, pushHistoryLayer]);

  const registerOtpBackHandler = useCallback((fn) => {
    otpBackHandlerRef.current = fn;
    return () => {
      if (otpBackHandlerRef.current === fn) otpBackHandlerRef.current = null;
    };
  }, []);

  const registerAdminBackHandler = useCallback((fn) => {
    adminBackHandlerRef.current = fn;
    return () => {
      if (adminBackHandlerRef.current === fn) adminBackHandlerRef.current = null;
    };
  }, []);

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
        navigateBackHome,
        isAdminMode,
        ebooks,
        setEbooks,
        filteredEbooks,
        featuredBook,
        loading,
        fetchEbooks,
        selectedCategory,
        setSelectedCategory,
        selectCategory,
        searchTerm,
        setSearchTerm,
        siteConfig,
        setSiteConfig,
        attribution,
        otpModalBook,
        setOtpModalBook,
        openDownloadGate,
        closeDownloadGate,
        registerOtpBackHandler,
        selectedBook,
        setSelectedBook,
        openBookDetails,
        closeBookDetails,
        readerBook,
        setReaderBook,
        registerAdminBackHandler,
        pushHistoryLayer,
        closeHistoryLayer,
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
