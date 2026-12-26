import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SharePayload } from '../components/SocialShareModal.tsx';
import { getDictionary, type TranslationDict } from '../i18n/index.ts';
import type {
  ArticleItem,
  Branch,
  FeatureFlag,
  Locale,
  Organization,
  ProductItem,
  Professional,
  PromotionCampaign,
  ServiceItem,
  UserProfile,
  WorkspaceType,
} from '../shared/types.ts';

export type ConsumerView =
  | 'home'
  | 'explore'
  | 'shop'
  | 'myLife'
  | 'bookings'
  | 'membership'
  | 'academy'
  | 'careers'
  | 'account';

export interface CartLine {
  product: ProductItem;
  qty: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  kind: 'success' | 'error' | 'info';
}

export interface PublicBootstrap {
  appMode: 'build' | 'demo' | 'official';
  demoLoginEnabled: boolean;
  testDataSeedEnabled?: boolean;
  subscriptionWallsEnabled?: boolean;
  organizations: Organization[];
  branches: Branch[];
  professionals: Professional[];
  services: ServiceItem[];
  products: ProductItem[];
  promotions: PromotionCampaign[];
  articles: ArticleItem[];
  featureFlags: FeatureFlag[];
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: TranslationDict;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  consumerView: ConsumerView;
  setConsumerView: (v: ConsumerView) => void;
  token: string | null;
  user: UserProfile | null;
  roles: string[];
  permissions: string[];
  workspaces: WorkspaceType[];
  publicData: PublicBootstrap | null;
  loadingBootstrap: boolean;
  refreshBootstrap: () => Promise<void>;
  apiFetch: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
  enterDemoPersona: (persona: string) => Promise<void>;
  resetDemoSession: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerAccount: (payload: {
    email: string;
    password: string;
    fullName: string;
    persona: string;
  }) => Promise<void>;
  googleClientId: string | null;
  loginWithGoogle: (idToken: string, persona?: string) => Promise<void>;
  logout: () => Promise<void>;
  cart: CartLine[];
  addToCart: (product: ProductItem) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  bookingService: ServiceItem | null;
  openBooking: (service: ServiceItem) => void;
  closeBooking: () => void;
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  conciergeOpen: boolean;
  setConciergeOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategoryCode: string;
  setSelectedCategoryCode: (code: string) => void;
  density: 'compact' | 'comfortable';
  toggleDensity: () => void;
  location: string;
  setLocation: (loc: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  recentModules: string[];
  trackModuleVisit: (id: string) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  selectedProviderId: string | null;
  openProviderProfile: (orgId: string) => void;
  closeProviderProfile: () => void;
  sharePayload: SharePayload | null;
  openShare: (payload: SharePayload) => void;
  closeShare: () => void;
  verifyDeepLink: string | null;
  clearVerifyDeepLink: () => void;
  toasts: ToastMessage[];
  pushToast: (text: string, kind?: ToastMessage['kind']) => void;
  dismissToast: (id: string) => void;
  dataRevision: number;
  bumpRevision: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCALE_STORAGE_KEY = 'vivora_locale_pref';
const THEME_STORAGE_KEY = 'vivora_theme_pref';
const DENSITY_STORAGE_KEY = 'vivora_density_pref';
const LOCATION_STORAGE_KEY = 'vivora_location_pref';
const FAVORITES_STORAGE_KEY = 'vivora_favorites_pref';
const RECENT_SEARCH_KEY = 'vivora_recent_searches';
const RECENT_MODULES_KEY = 'vivora_recent_modules';

function readJsonList(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'vi-VN';
  const param = new URLSearchParams(window.location.search).get('lang');
  const valid: Locale[] = ['vi-VN', 'en', 'zh-CN', 'ja-JP', 'ko-KR'];
  if (param && valid.includes(param as Locale)) return param as Locale;
  const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (saved && valid.includes(saved as Locale)) return saved as Locale;
  return 'vi-VN';
}

function readInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

function readInitialDensity(): 'compact' | 'comfortable' {
  if (typeof window === 'undefined') return 'compact';
  const saved = window.localStorage.getItem(DENSITY_STORAGE_KEY);
  return saved === 'comfortable' ? 'comfortable' : 'compact';
}

function readInitialDeepLink(): { workspace?: WorkspaceType; view?: ConsumerView; verify?: string } {
  if (typeof window === 'undefined') return {};
  const pathname = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const wsParam = params.get('ws') as WorkspaceType | null;
  const verify = params.get('verify')?.trim() || undefined;
  const viewParam = params.get('view') as ConsumerView | null;
  const validViews: ConsumerView[] = ['home', 'explore', 'shop', 'myLife', 'bookings', 'membership', 'academy', 'careers', 'account'];
  const validWorkspaces: WorkspaceType[] = ['consumer', 'business', 'training', 'admin', 'demo'];
  const workspace: WorkspaceType | undefined =
    pathname === '/experience' || pathname.startsWith('/experience/')
      ? 'demo'
      : wsParam && validWorkspaces.includes(wsParam)
        ? wsParam
        : undefined;
  if (verify) return { workspace, view: 'academy', verify };
  if (viewParam && validViews.includes(viewParam)) return { workspace, view: viewParam };
  return { workspace };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialDeepLink = useMemo(() => readInitialDeepLink(), []);
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme);
  const [density, setDensity] = useState<'compact' | 'comfortable'>(readInitialDensity);
  const [location, setLocationState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'TP. Hồ Chí Minh';
    return window.localStorage.getItem(LOCATION_STORAGE_KEY) || 'TP. Hồ Chí Minh';
  });
  const [activeWorkspace, setActiveWorkspaceState] = useState<WorkspaceType>(initialDeepLink.workspace || 'consumer');
  const [consumerView, setConsumerViewState] = useState<ConsumerView>(initialDeepLink.view || 'home');
  const [verifyDeepLink, setVerifyDeepLink] = useState<string | null>(initialDeepLink.verify || null);

  // Auth token stays strictly in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [workspaces, setWorkspaces] = useState<WorkspaceType[]>(['consumer', 'demo']);
  const [demoWorkspaceId, setDemoWorkspaceId] = useState<string | null>(null);

  const [publicData, setPublicData] = useState<PublicBootstrap | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(() => {
    const envId = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_GOOGLE_CLIENT_ID;
    return envId?.trim() || null;
  });
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string>('all');
  const [favorites, setFavorites] = useState<string[]>(() => readJsonList(FAVORITES_STORAGE_KEY));
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readJsonList(RECENT_SEARCH_KEY));
  const [recentModules, setRecentModules] = useState<string[]>(() => readJsonList(RECENT_MODULES_KEY));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [dataRevision, setDataRevision] = useState(0);

  const t = useMemo(() => getDictionary(locale), [locale]);

  const setActiveWorkspace = useCallback((ws: WorkspaceType) => {
    setActiveWorkspaceState(ws);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (ws === 'consumer') url.searchParams.delete('ws');
      else url.searchParams.set('ws', ws);
      window.history.pushState({ ws }, '', url.toString());
    }
  }, []);

  const setConsumerView = useCallback((view: ConsumerView) => {
    setConsumerViewState(view);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (view === 'home') url.searchParams.delete('view');
      else url.searchParams.set('view', view);
      url.searchParams.delete('ws');
      window.history.pushState({ view }, '', url.toString());
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const pathname = window.location.pathname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const ws = params.get('ws') as WorkspaceType | null;
      const view = params.get('view') as ConsumerView | null;
      const verify = params.get('verify');
      if (pathname === '/experience' || pathname.startsWith('/experience/')) {
        setActiveWorkspaceState('demo');
      } else if (ws && ['consumer', 'business', 'training', 'admin', 'demo'].includes(ws)) {
        setActiveWorkspaceState(ws);
      } else {
        setActiveWorkspaceState('consumer');
      }
      if (verify) {
        setConsumerViewState('academy');
        setVerifyDeepLink(verify);
      } else if (view && ['home', 'explore', 'shop', 'myLife', 'bookings', 'membership', 'academy', 'careers', 'account'].includes(view)) {
        setConsumerViewState(view);
      } else {
        setConsumerViewState('home');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-density', density);
    window.localStorage.setItem(DENSITY_STORAGE_KEY, density);
  }, [density]);

  const setLocation = useCallback((loc: string) => {
    setLocationState(loc);
    window.localStorage.setItem(LOCATION_STORAGE_KEY, loc);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev].slice(0, 60);
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const addRecentSearch = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const next = [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 8);
      window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    window.localStorage.removeItem(RECENT_SEARCH_KEY);
  }, []);

  const trackModuleVisit = useCallback((id: string) => {
    setRecentModules((prev) => {
      const next = [id, ...prev.filter((item) => item !== id)].slice(0, 6);
      window.localStorage.setItem(RECENT_MODULES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const pushToast = useCallback((text: string, kind: ToastMessage['kind'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const bumpRevision = useCallback(() => setDataRevision((n) => n + 1), []);

  const apiFetch = useCallback(
    async <T = unknown>(url: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers);
      if (!headers.has('Content-Type') && init.body) {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...init, headers });
      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      if (!isJson) {
        if (!res.ok) {
          throw new Error(`HTTP_${res.status}`);
        }
        throw new Error(`API_NON_JSON_RESPONSE (${url})`);
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error((data as { error?: string }).error || `HTTP_${res.status}`);
        throw err;
      }
      return data as T;
    },
    [token]
  );

  const refreshBootstrap = useCallback(async () => {
    setLoadingBootstrap(true);
    try {
      const data = await apiFetch<PublicBootstrap>('/api/public/bootstrap');
      setPublicData(data);
    } catch (err) {
      const detail = err instanceof Error ? err.message : t.common.error;
      pushToast(`${t.common.error}: ${detail}`, 'error');
    } finally {
      setLoadingBootstrap(false);
    }
  }, [apiFetch, pushToast, t.common.error]);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap, dataRevision]);

  const applySessionPayload = useCallback(
    (payload: {
      token: string;
      user: UserProfile;
      roles: string[];
      permissions: string[];
      workspaces: WorkspaceType[];
      demoWorkspaceId?: string;
    }) => {
      setToken(payload.token);
      setUser(payload.user);
      setRoles(payload.roles);
      setPermissions(payload.permissions);
      setWorkspaces(payload.workspaces);
      if (payload.demoWorkspaceId) setDemoWorkspaceId(payload.demoWorkspaceId);
      bumpRevision();
    },
    [bumpRevision]
  );

  const enterDemoPersona = useCallback(
    async (persona: string) => {
      const data = await apiFetch<{
        token: string;
        user: UserProfile;
        roles: string[];
        permissions: string[];
        workspaces: WorkspaceType[];
        demoWorkspaceId: string;
      }>('/api/demo/session', {
        method: 'POST',
        body: JSON.stringify({ persona, workspaceId: demoWorkspaceId ?? undefined }),
      });
      applySessionPayload(data);
      if (persona === 'platform_admin') {
        setActiveWorkspace('admin');
      } else if (
        persona === 'business_owner' ||
        persona === 'branch_manager' ||
        persona === 'receptionist' ||
        persona === 'marketing' ||
        persona === 'professional' ||
        persona === 'supplier'
      ) {
        setActiveWorkspace('business');
      } else {
        setActiveWorkspace('consumer');
        setConsumerView(persona === 'affiliate' ? 'myLife' : 'home');
      }
      pushToast(`${data.user.fullName} · ${persona}`, 'success');
    },
    [apiFetch, applySessionPayload, demoWorkspaceId, pushToast]
  );

  const resetDemoSession = useCallback(async () => {
    await apiFetch('/api/demo/reset', { method: 'POST' });
    setCart([]);
    bumpRevision();
    pushToast(t.demo.resetSuccess, 'success');
  }, [apiFetch, bumpRevision, pushToast, t.demo.resetSuccess]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const data = await apiFetch<{
        token: string;
        user: UserProfile;
        roles: string[];
        permissions: string[];
        workspaces: WorkspaceType[];
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      applySessionPayload(data);
      setAuthOpen(false);
      setActiveWorkspace('consumer');
      pushToast(data.user.fullName, 'success');
    },
    [apiFetch, applySessionPayload, pushToast]
  );

  const registerAccount = useCallback(
    async (payload: { email: string; password: string; fullName: string; persona: string }) => {
      const data = await apiFetch<{
        token: string;
        user: UserProfile;
        roles: string[];
        permissions: string[];
        workspaces: WorkspaceType[];
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...payload, locale }),
      });
      applySessionPayload(data);
      setAuthOpen(false);
      setActiveWorkspace('consumer');
      pushToast(data.user.fullName, 'success');
    },
    [apiFetch, applySessionPayload, locale, pushToast]
  );

  useEffect(() => {
    fetch('/api/auth/providers')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { googleClientId?: string | null } | null) => {
        if (data?.googleClientId) setGoogleClientId(data.googleClientId);
      })
      .catch(() => {});
  }, []);

  const loginWithGoogle = useCallback(
    async (idToken: string, persona = 'customer') => {
      const data = await apiFetch<{
        token: string;
        user: UserProfile;
        roles: string[];
        permissions: string[];
        workspaces: WorkspaceType[];
      }>('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken, persona, locale }),
      });
      applySessionPayload(data);
      setAuthOpen(false);
      setActiveWorkspace('consumer');
      pushToast(`${data.user.fullName} · Google`, 'success');
    },
    [apiFetch, applySessionPayload, locale, pushToast, setActiveWorkspace]
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during logout cleanup
    }
    setToken(null);
    setUser(null);
    setRoles([]);
    setPermissions([]);
    setWorkspaces(['consumer', 'demo']);
    setActiveWorkspace('consumer');
    setConsumerView('home');
    setCart([]);
    bumpRevision();
  }, [apiFetch, bumpRevision]);

  const addToCart = useCallback(
    (product: ProductItem) => {
      if (product.regulated) {
        pushToast(t.sections.regulatedLocked, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((line) => line.product.id === product.id);
        if (existing) {
          return prev.map((line) =>
            line.product.id === product.id ? { ...line, qty: Math.min(product.stockQty, line.qty + 1) } : line
          );
        }
        return [...prev, { product, qty: 1 }];
      });
      pushToast(`${product.name[locale]}`, 'success');
    },
    [locale, pushToast, t.sections.regulatedLocked]
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((line) => line.product.id !== productId)
        : prev.map((line) => (line.product.id === productId ? { ...line, qty } : line))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value: AppContextValue = {
    locale,
    setLocale: setLocaleState,
    t,
    theme,
    toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    activeWorkspace,
    setActiveWorkspace,
    consumerView,
    setConsumerView,
    token,
    user,
    roles,
    permissions,
    workspaces,
    publicData,
    loadingBootstrap,
    refreshBootstrap,
    apiFetch,
    enterDemoPersona,
    resetDemoSession,
    loginWithEmail,
    registerAccount,
    googleClientId,
    loginWithGoogle,
    logout,
    cart,
    addToCart,
    updateCartQty,
    clearCart,
    bookingService,
    openBooking: (service) => {
      if (service.regulated) {
        pushToast(t.sections.regulatedLocked, 'error');
        return;
      }
      setBookingService(service);
    },
    closeBooking: () => setBookingService(null),
    authOpen,
    setAuthOpen,
    cartOpen,
    setCartOpen,
    conciergeOpen,
    setConciergeOpen,
    searchQuery,
    setSearchQuery,
    selectedCategoryCode,
    setSelectedCategoryCode,
    density,
    toggleDensity: () => setDensity((prev) => (prev === 'compact' ? 'comfortable' : 'compact')),
    location,
    setLocation,
    favorites,
    toggleFavorite,
    isFavorite,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    recentModules,
    trackModuleVisit,
    commandOpen,
    setCommandOpen,
    selectedProviderId,
    openProviderProfile: (orgId) => setSelectedProviderId(orgId),
    closeProviderProfile: () => setSelectedProviderId(null),
    sharePayload,
    openShare: (payload) => setSharePayload(payload),
    closeShare: () => setSharePayload(null),
    verifyDeepLink,
    clearVerifyDeepLink: () => setVerifyDeepLink(null),
    toasts,
    pushToast,
    dismissToast,
    dataRevision,
    bumpRevision,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
