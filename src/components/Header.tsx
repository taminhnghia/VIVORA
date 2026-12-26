import {
  Briefcase,
  Calendar,
  Compass,
  Globe,
  GraduationCap,
  Heart,
  Home,
  MessageSquare,
  Moon,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import React from 'react';
import { useApp, type ConsumerView } from '../context/AppContext.tsx';
import { SHARE_STRINGS } from '../i18n/shareStrings.ts';
import { SUPPORTED_LOCALES } from '../shared/masterData.ts';
import { CONSUMER_NAV_5, MOBILE_NAV_5 } from '../shared/navigation.ts';
import type { Locale, WorkspaceType } from '../shared/types.ts';
import { VivoraAvatar, VivoraLogoMark } from './VivoraBrand.tsx';

export const Header: React.FC = () => {
  const {
    locale,
    setLocale,
    t,
    theme,
    toggleTheme,
    activeWorkspace,
    setActiveWorkspace,
    consumerView,
    setConsumerView,
    user,
    workspaces,
    publicData,
    cart,
    setAuthOpen,
    setCartOpen,
    setConciergeOpen,
    setCommandOpen,
    density,
    toggleDensity,
    openShare,
  } = useApp();
  const shareText = SHARE_STRINGS[locale];

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);

  const navLinks: { id: ConsumerView; label: string }[] = CONSUMER_NAV_5.map((item) => ({
    id: item.id,
    label: t.nav[item.labelKey],
  }));

  const handleNavClick = (id: ConsumerView) => {
    setActiveWorkspace('consumer');
    setConsumerView(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Compact Build / Demo Mode bar (24px) — strictly hidden in Official mode */}
      {(publicData?.appMode === 'build' || publicData?.appMode === 'demo') && (
        <div className="bg-[#164B43] text-[#F8F5ED] dark:bg-[#1E2A26] dark:text-[#D8B784] text-[11px] h-6 flex items-center justify-between px-4 md:px-6 border-b border-[#164B43]/20 dark:border-white/10">
          <span className="truncate">
            {publicData.appMode === 'build'
              ? `BUILD MODE · ${t.brand.demoBanner}`
              : t.brand.demoBanner}
          </span>
          <button
            onClick={() => setActiveWorkspace('demo')}
            className="whitespace-nowrap shrink-0 ml-4 underline underline-offset-2 hover:text-[#D8B784] transition-colors cursor-pointer"
          >
            {t.nav.demoCenter}
          </button>
        </div>
      )}

      {/* Compact SMP 02 3-Zone Top Bar (48px): [Brand] — [5 single-line links] — [1 primary action] */}
      <header className="bg-[#F8F5ED] dark:bg-[#111715] border-b border-[#222D2A]/12 dark:border-[#EDEAE2]/12">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-12 flex items-center justify-between gap-6">
          <button
            onClick={() => handleNavClick('home')}
            className="inline-flex items-center gap-2 font-display text-xl font-semibold tracking-[0.14em] text-[#164B43] dark:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer vivora-btn-press"
          >
            <VivoraLogoMark size={26} />
            <span>VIVORA</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#53615D] dark:text-[#B5C1BC]" aria-label="Primary navigation">
            {navLinks.map((item) => {
              const active = activeWorkspace === 'consumer' && consumerView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#164B43] dark:text-[#EDEAE2] border-[#164B43] dark:border-[#8EAEA0]'
                      : 'border-transparent hover:text-[#222D2A] dark:hover:text-[#EDEAE2]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                openShare({
                  kind: 'app',
                  title: shareText.defaultAppTitle,
                  description: shareText.defaultAppDesc,
                  image: '/images/vivora_og_thumbnail.jpg',
                })
              }
              aria-label={shareText.shareApp}
              title={shareText.shareApp}
              className="vivora-btn-press p-1.5 rounded-md border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[#53615D] dark:text-[#B5C1BC] hover:text-[#164B43] dark:hover:text-[#8EAEA0] hover:border-[#164B43] dark:hover:border-[#8EAEA0] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (user) {
                  setActiveWorkspace('consumer');
                  setConsumerView('account');
                } else {
                  setAuthOpen(true);
                }
              }}
              className="vivora-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] hover:bg-[#103A34] dark:hover:bg-[#A5C2B5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (
                <VivoraAvatar sizeClass="w-4 h-4" initials={user.avatarInitials} src="" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D8B784] dark:bg-[#164B43] vivora-live-dot" />
              )}
              <span className="max-w-[120px] truncate">{user ? user.fullName : t.nav.signIn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Compact Workspace & Utility Toolbar (36px) */}
      <div className="hidden md:block bg-[#EFEBE1] dark:bg-[#18201E] border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
        <div className="max-w-[1440px] mx-auto px-6 h-9 flex items-center justify-between gap-4 text-[12px]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: 'consumer', label: t.nav.consumerApp, icon: Home },
                { id: 'business', label: t.nav.businessOs, icon: Briefcase },
                { id: 'training', label: t.nav.trainingOs, icon: GraduationCap },
                { id: 'admin', label: t.nav.adminCenter, icon: ShieldCheck },
                { id: 'demo', label: t.nav.demoCenter, icon: Sparkles },
              ] as { id: WorkspaceType; label: string; icon: React.ElementType }[]
            )
              .filter((ws) => ws.id === 'consumer' || ws.id === 'demo' || workspaces.includes(ws.id))
              .map((ws) => {
                const Icon = ws.icon;
                const active = activeWorkspace === ws.id;
                return (
                  <button
                    key={ws.id}
                    onClick={() => setActiveWorkspace(ws.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2] font-semibold'
                        : 'text-[#53615D] dark:text-[#B5C1BC] hover:text-[#222D2A] dark:hover:text-[#EDEAE2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{ws.label}</span>
                  </button>
                );
              })}

            <span className="mx-1.5 text-[#222D2A]/20 dark:text-[#EDEAE2]/20" aria-hidden="true">|</span>

            <button
              onClick={() => handleNavClick('careers')}
              className={`px-2 py-1 rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeWorkspace === 'consumer' && consumerView === 'careers'
                  ? 'text-[#164B43] dark:text-[#EDEAE2] font-semibold underline underline-offset-4'
                  : 'text-[#53615D] dark:text-[#B5C1BC] hover:text-[#222D2A] dark:hover:text-[#EDEAE2]'
              }`}
            >
              {t.nav.careers}
            </button>
            <button
              onClick={() => handleNavClick('membership')}
              className={`px-2 py-1 rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeWorkspace === 'consumer' && consumerView === 'membership'
                  ? 'text-[#164B43] dark:text-[#EDEAE2] font-semibold underline underline-offset-4'
                  : 'text-[#53615D] dark:text-[#B5C1BC] hover:text-[#222D2A] dark:hover:text-[#EDEAE2]'
              }`}
            >
              {t.nav.membership}
            </button>
          </div>

          <div className="flex items-center gap-3 text-[#53615D] dark:text-[#B5C1BC] shrink-0">
            <button
              onClick={() => setCommandOpen(true)}
              aria-label={t.smp03.searchTrigger}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded border border-[#222D2A]/12 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#111715] hover:border-[#164B43] dark:hover:border-[#8EAEA0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-3 h-3" aria-hidden="true" />
              <span className="text-[11px]">{t.common.search}</span>
              <span className="text-[10px] font-mono opacity-65">⌘K</span>
            </button>

            <button
              onClick={toggleDensity}
              title={density === 'compact' ? t.smp03.densityComfortable : t.smp03.densityCompact}
              className="flex items-center gap-1 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{density === 'compact' ? t.smp03.densityCompact : t.smp03.densityComfortable}</span>
            </button>

            <button
              onClick={() => setConciergeOpen(true)}
              className="flex items-center gap-1 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.concierge}</span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-1 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.cart}{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </button>

            <label className="flex items-center gap-1 cursor-pointer">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                aria-label={t.common.language}
                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LOCALES.map((item) => (
                  <option key={item.code} value={item.code} className="bg-[#FFFFFF] dark:bg-[#18201E] text-[#222D2A] dark:text-[#EDEAE2]">
                    {item.short} · {item.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.common.darkMode : t.common.lightMode}
              className="flex items-center hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MobileBottomNav: React.FC = () => {
  const { t, consumerView, setConsumerView, activeWorkspace, setActiveWorkspace } = useApp();

  const iconMap = {
    home: Home,
    compass: Compass,
    calendar: Calendar,
    heart: Heart,
    user: User,
  };
  const items = MOBILE_NAV_5.map((item) => ({
    id: item.id,
    label: t.nav[item.labelKey],
    icon: iconMap[item.icon],
  }));

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F5ED]/95 dark:bg-[#111715]/95 backdrop-blur-sm border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 pb-safe"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeWorkspace === 'consumer' && consumerView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveWorkspace('consumer');
                setConsumerView(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active
                  ? 'text-[#164B43] dark:text-[#8EAEA0]'
                  : 'text-[#6F7D79] dark:text-[#8B9A94]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
