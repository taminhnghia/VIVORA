import {
  Briefcase,
  Calendar,
  Compass,
  Globe,
  Heart,
  Home,
  MessageSquare,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import React from 'react';
import { useApp, type ConsumerView } from '../context/AppContext.tsx';
import { SUPPORTED_LOCALES } from '../shared/masterData.ts';
import type { Locale, WorkspaceType } from '../shared/types.ts';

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
  } = useApp();

  const cartCount = cart.reduce((sum, line) => sum + line.qty, 0);

  const navLinks: { id: ConsumerView; label: string }[] = [
    { id: 'explore', label: t.nav.explore },
    { id: 'shop', label: t.nav.shop },
    { id: 'myLife', label: t.nav.myLife },
    { id: 'bookings', label: t.nav.bookings },
    { id: 'membership', label: t.nav.membership },
  ];

  const handleNavClick = (id: ConsumerView) => {
    setActiveWorkspace('consumer');
    setConsumerView(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Demo / Mode indicator bar (kept under 32px) */}
      {publicData?.appMode === 'demo' && (
        <div className="bg-[#164B43] text-[#F8F5ED] dark:bg-[#1E2A26] dark:text-[#D8B784] text-[11px] h-7 flex items-center justify-between px-4 md:px-8 border-b border-[#164B43]/20 dark:border-white/10">
          <span className="truncate">{t.brand.demoBanner}</span>
          <button
            onClick={() => setActiveWorkspace('demo')}
            className="whitespace-nowrap shrink-0 ml-4 underline underline-offset-2 hover:text-[#D8B784] transition-colors cursor-pointer"
          >
            {t.nav.demoCenter}
          </button>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract: [Brand] — [5 single-line links] — [1 primary action] */}
      <header className="bg-[#F8F5ED]/95 dark:bg-[#111715]/95 backdrop-blur-sm border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Wordmark only */}
          <button
            onClick={() => handleNavClick('home')}
            className="font-display text-2xl font-semibold tracking-[0.14em] text-[#164B43] dark:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
          >
            VIVORA
          </button>

          {/* Zone 2: 5 concise single-line links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#53615D] dark:text-[#B5C1BC]" aria-label="Primary navigation">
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

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => {
                if (user) {
                  setActiveWorkspace('consumer');
                  setConsumerView('account');
                } else {
                  setAuthOpen(true);
                }
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] hover:bg-[#103A34] dark:hover:bg-[#A5C2B5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? user.fullName : t.nav.signIn}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Workspace & Locale Toolbar (below <header> to keep header 3-zone pure) */}
      <div className="hidden md:block bg-[#EFEBE1]/80 dark:bg-[#18201E]/95 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
        <div className="max-w-[1440px] mx-auto px-8 h-10 flex items-center justify-between gap-4 text-xs">
          {/* Workspace Switcher */}
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'consumer', label: t.nav.consumerApp, icon: Home },
                { id: 'business', label: t.nav.businessOs, icon: Briefcase },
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
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
          </div>

          {/* Utility controls: Concierge, Bag, Language, Theme */}
          <div className="flex items-center gap-4 text-[#53615D] dark:text-[#B5C1BC]">
            <button
              onClick={() => setConciergeOpen(true)}
              className="flex items-center gap-1.5 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.nav.concierge}</span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-1.5 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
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
              className="flex items-center gap-1 hover:text-[#164B43] dark:hover:text-[#EDEAE2] whitespace-nowrap shrink-0 cursor-pointer"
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

  const items: { id: ConsumerView; label: string; icon: React.ElementType }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'explore', label: t.nav.explore, icon: Compass },
    { id: 'myLife', label: t.nav.myLife, icon: Heart },
    { id: 'bookings', label: t.nav.bookings, icon: Calendar },
    { id: 'account', label: t.nav.account, icon: User },
  ];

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
