import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  Search,
  ShoppingBag,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useApp, type ConsumerView } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { computeMatchScore, MAIN_CATEGORIES_8 } from '../shared/categories.ts';
import { MODULE_DIRECTORY } from '../shared/navigation.ts';
import type { WorkspaceType } from '../shared/types.ts';

type SearchGroupKey =
  | 'services'
  | 'businesses'
  | 'professionals'
  | 'products'
  | 'courses'
  | 'academies'
  | 'jobs'
  | 'articles'
  | 'modules';

interface SearchResultItem {
  id: string;
  group: SearchGroupKey;
  title: string;
  subtitle: string;
  regulated?: boolean;
  verified?: boolean;
  priceVnd?: number;
  targetWorkspace: WorkspaceType;
  targetView?: string;
  targetEntityId?: string;
  score: number;
}

interface SearchApiResponse {
  query: string;
  total: number;
  groups: Record<SearchGroupKey, SearchResultItem[]>;
}

const GROUP_ORDER: SearchGroupKey[] = [
  'modules',
  'services',
  'businesses',
  'professionals',
  'products',
  'courses',
  'academies',
  'jobs',
  'articles',
];

const GROUP_ICON: Record<SearchGroupKey, React.ElementType> = {
  services: Sparkles,
  businesses: Building2,
  professionals: UserCheck,
  products: ShoppingBag,
  courses: GraduationCap,
  academies: BookOpen,
  jobs: Briefcase,
  articles: BookOpen,
  modules: Layers,
};

export const CommandSearchModal: React.FC = () => {
  const {
    locale,
    t,
    apiFetch,
    commandOpen,
    setCommandOpen,
    setActiveWorkspace,
    setConsumerView,
    setSelectedCategoryCode,
    setSearchQuery,
    openProviderProfile,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    recentModules,
    trackModuleVisit,
    workspaces,
  } = useApp();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [commandOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<SearchApiResponse>(
          `/api/search?q=${encodeURIComponent(trimmed)}&locale=${encodeURIComponent(locale)}`
        );
        setResults(data);
      } catch {
        // Deterministic client-side module fallback when offline
        const matchedMods = MODULE_DIRECTORY.filter((m) => {
          if (m.requiredWorkspaceAccess && !workspaces.includes(m.requiredWorkspaceAccess)) return false;
          return computeMatchScore(trimmed, [m.label[locale], m.description[locale], ...m.keywords]) > 0;
        }).map((m) => ({
          id: m.id,
          group: 'modules' as const,
          title: m.label[locale],
          subtitle: m.description[locale],
          targetWorkspace: m.workspace,
          targetView: m.consumerView,
          score: 10,
        }));
        setResults({
          query: trimmed,
          total: matchedMods.length,
          groups: {
            services: [],
            businesses: [],
            professionals: [],
            products: [],
            courses: [],
            academies: [],
            jobs: [],
            articles: [],
            modules: matchedMods,
          },
        });
      } finally {
        setLoading(false);
      }
    }, 160);
    return () => window.clearTimeout(timer);
  }, [apiFetch, commandOpen, locale, query, workspaces]);

  if (!commandOpen) return null;

  const navigateItem = (item: SearchResultItem) => {
    if (query.trim()) addRecentSearch(query.trim());
    if (item.group === 'modules') {
      trackModuleVisit(item.id);
    }
    setCommandOpen(false);
    if (item.group === 'businesses' && item.targetEntityId) {
      openProviderProfile(item.targetEntityId);
      return;
    }
    if (item.group === 'professionals' && item.targetEntityId) {
      openProviderProfile(item.targetEntityId);
      return;
    }
    if (item.targetWorkspace !== 'consumer') {
      setActiveWorkspace(item.targetWorkspace);
      return;
    }
    setActiveWorkspace('consumer');
    if (item.group === 'services' || item.group === 'products') {
      setSearchQuery(query.trim());
    }
    setConsumerView((item.targetView as ConsumerView) || 'home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const quickModules = MODULE_DIRECTORY.filter(
    (m) => !m.requiredWorkspaceAccess || workspaces.includes(m.requiredWorkspaceAccess)
  );
  const visitedModules = recentModules
    .map((id) => quickModules.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111715]/55 flex items-start justify-center pt-14 md:pt-20 px-4"
      onClick={() => setCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.smp03.searchTrigger}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
          <Search className="w-4 h-4 text-[#6F7D79] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.smp03.searchPlaceholder}
            className="flex-1 bg-transparent text-sm text-[#222D2A] dark:text-[#EDEAE2] placeholder:text-[#6F7D79] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-[#6F7D79] hover:text-[#222D2A] dark:hover:text-[#EDEAE2] cursor-pointer"
            >
              {t.smp03.clearRecent}
            </button>
          )}
          <button
            onClick={() => setCommandOpen(false)}
            aria-label={t.common.close}
            className="p-1 text-[#6F7D79] hover:text-[#222D2A] dark:hover:text-[#EDEAE2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {!query.trim() && (
            <>
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6F7D79]">
                      {t.smp03.recentSearches}
                    </span>
                    <button
                      onClick={clearRecentSearches}
                      className="text-[11px] text-[#6F7D79] hover:text-[#164B43] dark:hover:text-[#8EAEA0] cursor-pointer"
                    >
                      {t.smp03.clearRecent}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((s) => (
                      <button
                        key={s}
                        onClick={() => setQuery(s)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 hover:border-[#164B43] dark:hover:border-[#8EAEA0] cursor-pointer"
                      >
                        <Clock className="w-3 h-3 text-[#6F7D79]" />
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6F7D79] mb-2">
                  {t.sections.categories}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MAIN_CATEGORIES_8.map((cat) => (
                    <button
                      key={cat.code}
                      onClick={() => {
                        setCommandOpen(false);
                        setActiveWorkspace('consumer');
                        if (cat.targetView === 'explore') {
                          setSelectedCategoryCode(cat.code);
                        }
                        setConsumerView(cat.targetView);
                      }}
                      className="px-2.5 py-2 text-left rounded border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 hover:border-[#164B43] dark:hover:border-[#8EAEA0] transition-colors cursor-pointer"
                    >
                      <span className="text-[10px] font-mono text-[#6F7D79]">{cat.code}</span>
                      <p className="text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2] truncate">
                        {cat.label[locale]}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6F7D79] mb-2">
                  {t.smp03.quickJump}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {(visitedModules.length > 0 ? visitedModules : quickModules.slice(0, 6)).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        trackModuleVisit(m.id);
                        setCommandOpen(false);
                        if (m.workspace !== 'consumer') {
                          setActiveWorkspace(m.workspace);
                        } else {
                          setActiveWorkspace('consumer');
                          setConsumerView(m.consumerView || 'home');
                        }
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded text-left hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] truncate">{m.label[locale]}</p>
                        <p className="text-[11px] text-[#6F7D79] truncate">{m.description[locale]}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6F7D79] shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {query.trim() && loading && (
            <p className="text-xs text-[#6F7D79] py-6 text-center">{t.common.loading}</p>
          )}

          {query.trim() && !loading && results && results.total === 0 && (
            <p className="text-xs text-[#6F7D79] py-8 text-center">{t.smp03.searchEmpty}</p>
          )}

          {query.trim() && !loading && results && results.total > 0 && (
            <div className="space-y-4">
              {GROUP_ORDER.map((gk) => {
                const items = results.groups[gk] || [];
                if (items.length === 0) return null;
                const Icon = GROUP_ICON[gk];
                return (
                  <div key={gk}>
                    <div className="flex items-center gap-1.5 mb-1.5 text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6F7D79]">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.smp03.groups[gk]}</span>
                    </div>
                    <div className="divide-y divide-[#222D2A]/8 dark:divide-[#EDEAE2]/8 border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-lg overflow-hidden">
                      {items.map((item) => (
                        <button
                          key={`${item.group}-${item.id}`}
                          onClick={() => navigateItem(item)}
                          className="w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F5ED] dark:hover:bg-[#202A27] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] truncate">
                                {item.title}
                              </span>
                              {item.regulated && (
                                <Lock className="w-3 h-3 text-[#9B6418] shrink-0" aria-label={t.sections.regulatedLocked} />
                              )}
                            </div>
                            <p className="text-[11px] text-[#6F7D79] truncate">{item.subtitle}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {typeof item.priceVnd === 'number' && (
                              <span className="text-xs font-mono tabular-nums text-[#164B43] dark:text-[#8EAEA0]">
                                {formatVnd(item.priceVnd, locale)}
                              </span>
                            )}
                            <ArrowRight className="w-3.5 h-3.5 text-[#6F7D79]" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-[#F8F5ED] dark:bg-[#111715] border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between text-[11px] text-[#6F7D79]">
          <span>{t.smp03.searchHint}</span>
          <span className="font-mono">Ctrl/Cmd + K</span>
        </div>
      </div>
    </div>
  );
};
