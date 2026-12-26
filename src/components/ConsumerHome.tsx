import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Dumbbell,
  GraduationCap,
  Heart,
  Leaf,
  Lock,
  MapPin,
  MessageSquare,
  QrCode,
  Salad,
  Search,
  ShoppingBag,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { MAIN_CATEGORIES_8, type CategoryIconKey } from '../shared/categories.ts';
import { MEMBERSHIP_TIERS } from '../shared/masterData.ts';
import { MediaCard } from './MediaCard.tsx';
import { ShareButton } from './SocialShareModal.tsx';

const HERO_IMAGE = '/images/vivora_hero_sanctuary_1798098545762.jpg';

const CATEGORY_ICON: Record<CategoryIconKey, React.ElementType> = {
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  leaf: Leaf,
  dumbbell: Dumbbell,
  salad: Salad,
  heart: Heart,
  graduation: GraduationCap,
  bag: ShoppingBag,
};

const CITY_OPTIONS = ['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'];

export const ConsumerHome: React.FC = () => {
  const {
    locale,
    t,
    publicData,
    setConsumerView,
    setActiveWorkspace,
    setCommandOpen,
    setSelectedCategoryCode,
    location,
    setLocation,
    openBooking,
    addToCart,
    setConciergeOpen,
    openProviderProfile,
    toggleFavorite,
    isFavorite,
  } = useApp();

  const activeServices = (publicData?.services ?? []).filter((s) => !s.regulated);
  const products = publicData?.products ?? [];
  const organizations = publicData?.organizations ?? [];
  const professionals = publicData?.professionals ?? [];
  const promotions = publicData?.promotions ?? [];
  const articles = publicData?.articles ?? [];

  const openCategory = (code: string, target: 'explore' | 'shop' | 'academy') => {
    setActiveWorkspace('consumer');
    if (target === 'explore') {
      setSelectedCategoryCode(code);
    }
    setConsumerView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-10 pb-20 md:pb-12">
      {/* Compact Editorial Hero (SMP 03: compact, flat palette, zero gradients) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 pt-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] rounded-xl overflow-hidden">
          <div className="lg:col-span-7 p-6 md:p-8 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#164B43] dark:text-[#8EAEA0] font-semibold">
              {t.hero.kicker}
            </p>
            <h1 className="font-display text-3xl md:text-4xl lg:text-[42px] font-semibold leading-[1.12] text-[#222D2A] dark:text-[#EDEAE2] text-balance">
              {t.hero.headline}
            </h1>
            <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] leading-relaxed max-w-[54ch]">
              {t.hero.subheadline}
            </p>

            {/* Location Picker + Universal Search Trigger */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1 max-w-xl">
              <label className="flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-xs font-medium shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#164B43] dark:text-[#8EAEA0]" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label={t.smp03.locationLabel}
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  {CITY_OPTIONS.map((city) => (
                    <option key={city} value={city} className="bg-[#FFFFFF] dark:bg-[#18201E]">
                      {city}
                    </option>
                  ))}
                </select>
              </label>

              <button
                onClick={() => setCommandOpen(true)}
                className="flex-1 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs text-[#6F7D79] hover:border-[#164B43] dark:hover:border-[#8EAEA0] transition-colors text-left cursor-pointer"
              >
                <span className="flex items-center gap-2 truncate">
                  <Search className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0] shrink-0" />
                  <span className="truncate">{t.smp03.searchTrigger}</span>
                </span>
                <span className="hidden sm:inline font-mono text-[10px] opacity-65 shrink-0">⌘K</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => setConsumerView('explore')}
                className="px-4 py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold hover:bg-[#103A34] transition-colors cursor-pointer"
              >
                {t.hero.exploreCta}
              </button>
              {publicData?.appMode !== 'official' && (
                <button
                  onClick={() => setActiveWorkspace('demo')}
                  className="px-4 py-2 rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-xs font-medium hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] transition-colors cursor-pointer"
                >
                  {t.hero.demoCta}
                </button>
              )}
              <span className="text-[11px] text-[#6F7D79] hidden xl:inline">
                {t.hero.trust1} · {t.hero.trust2}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 h-56 lg:h-[330px] overflow-hidden bg-[#EFEBE1] dark:bg-[#202A27]">
            <img
              src={HERO_IMAGE}
              alt="VIVORA Wellness Sanctuary"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 8 Simplified Main Category Shortcuts (SMP 04: compact 4x2 mobile, 8x1 desktop) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.categories}
            </h2>
            <p className="text-xs text-[#6F7D79] mt-0.5">{t.sections.categoriesSub}</p>
          </div>
          <button
            onClick={() => openCategory('all', 'explore')}
            className="text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline whitespace-nowrap cursor-pointer"
          >
            {t.sections.viewAll}
          </button>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2">
          {MAIN_CATEGORIES_8.map((cat) => {
            const Icon = CATEGORY_ICON[cat.iconKey];
            return (
              <button
                key={cat.code}
                onClick={() => openCategory(cat.code, cat.targetView)}
                className="min-h-[68px] p-2 sm:p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 hover:border-[#164B43] dark:hover:border-[#8EAEA0] text-center lg:text-left transition-colors cursor-pointer flex flex-col items-center lg:items-start justify-center gap-1.5"
              >
                <div className="flex items-center justify-center lg:justify-between w-full">
                  <Icon className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0]" />
                  {cat.regulated ? (
                    <Lock className="hidden lg:block w-3 h-3 text-[#9B6418] dark:text-[#E3BA78]" aria-label={t.sections.regulatedLocked} />
                  ) : (
                    <span className="hidden lg:inline text-[10px] font-mono text-[#6F7D79]">{cat.code}</span>
                  )}
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-tight line-clamp-2">
                  {cat.label[locale]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Actions Strip */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10 py-3">
          {[
            { label: t.smp03.qaBook, icon: Calendar, action: () => setConsumerView('explore') },
            { label: t.smp03.qaShop, icon: ShoppingBag, action: () => setConsumerView('shop') },
            { label: t.smp03.qaLearn, icon: GraduationCap, action: () => setConsumerView('academy') },
            { label: t.smp03.qaVerify, icon: QrCode, action: () => setConsumerView('academy') },
            { label: t.smp03.qaCareers, icon: Briefcase, action: () => setConsumerView('careers') },
            { label: t.smp03.qaConcierge, icon: MessageSquare, action: () => setConciergeOpen(true) },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                onClick={qa.action}
                className="flex items-center justify-center gap-2 py-2 px-2 rounded-md hover:bg-[#EFEBE1] dark:hover:bg-[#18201E] text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2] transition-colors cursor-pointer min-h-[40px]"
              >
                <Icon className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0] shrink-0" />
                <span className="truncate">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Available Services */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.featuredServices}
            </h2>
            <p className="text-xs text-[#6F7D79] mt-0.5">{t.sections.featuredServicesSub}</p>
          </div>
          <button
            onClick={() => openCategory('all', 'explore')}
            className="text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeServices.slice(0, 3).map((svc) => {
            const org = organizations.find((o) => o.id === svc.organizationId);
            const fav = isFavorite(`svc:${svc.id}`);
            return (
              <article
                key={svc.id}
                className="vivora-card-lift bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="relative">
                  <MediaCard
                    src={svc.imageUrl}
                    alt={svc.name[locale]}
                    title={svc.name[locale]}
                    aspectClass="aspect-[16/9]"
                  />
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <ShareButton
                      payload={{
                        kind: 'service',
                        id: svc.id,
                        title: svc.name[locale],
                        description: `${org?.name || 'VIVORA'} · ${formatVnd(svc.priceVnd, locale)}`,
                        image: svc.imageUrl,
                      }}
                      className="w-8 h-8 rounded-full"
                    />
                    <button
                      onClick={() => toggleFavorite(`svc:${svc.id}`)}
                      aria-label={fav ? t.smp03.saved : t.smp03.save}
                      className="vivora-btn-press w-8 h-8 rounded-full bg-[#FFFFFF]/90 dark:bg-[#111715]/90 flex items-center justify-center border border-[#222D2A]/10 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${fav ? 'fill-[#9B3030] text-[#9B3030]' : 'text-[#222D2A] dark:text-[#EDEAE2]'}`} />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <button
                      onClick={() => org && openProviderProfile(org.id)}
                      className="text-[11px] uppercase tracking-[0.12em] text-[#6F7D79] hover:text-[#164B43] dark:hover:text-[#8EAEA0] cursor-pointer"
                    >
                      {org?.name} · {svc.durationMinutes} {t.sections.minutes}
                    </button>
                    <h3 className="font-display text-xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-1">
                      {svc.name[locale]}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#164B43] dark:text-[#8EAEA0]">
                      {formatVnd(svc.priceVnd, locale)}
                    </span>
                    <button
                      onClick={() => openBooking(svc)}
                      className="px-3 py-1.5 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer"
                    >
                      {t.sections.bookNow}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Verified Businesses & Active Offers Split */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.verifiedBusinesses}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {organizations.slice(0, 4).map((org) => (
              <button
                key={org.id}
                onClick={() => openProviderProfile(org.id)}
                className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 hover:border-[#164B43] dark:hover:border-[#8EAEA0] text-left transition-colors cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#6F7D79]">{org.industryCode} · {org.city}</span>
                  {org.verificationStatus === 'verified' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1D634E] dark:text-[#79C4A8]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#9B6418]" />
                  )}
                </div>
                <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{org.name}</h3>
                <p className="text-xs text-[#6F7D79] line-clamp-2">{org.description[locale]}</p>
                <div className="flex items-center justify-between text-[11px] text-[#53615D] dark:text-[#B5C1BC] pt-1">
                  <span>{org.district}</span>
                  <span>{org.operatingHours}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.promotionsTitle}
          </h2>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            {promotions.slice(0, 3).map((promo) => (
              <div key={promo.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-semibold text-[#9E7C48] dark:text-[#D8B784]">
                    {promo.code} · {promo.templateCode}
                  </p>
                  <p className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] truncate mt-0.5">
                    {promo.name[locale]}
                  </p>
                  <p className="text-xs text-[#6F7D79] truncate">{promo.description[locale]}</p>
                </div>
                <button
                  onClick={() => setConsumerView('explore')}
                  className="text-xs font-semibold text-[#164B43] dark:text-[#8EAEA0] hover:underline shrink-0 cursor-pointer"
                >
                  {t.sections.bookNow}
                </button>
              </div>
            ))}
          </div>

          {/* Concierge Strip */}
          <div className="p-4 rounded-xl bg-[#164B43] text-[#F8F5ED] dark:bg-[#202A27] dark:text-[#EDEAE2] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold">{t.concierge.title}</p>
              <p className="text-[11px] opacity-80 truncate">{t.concierge.subtitle}</p>
            </div>
            <button
              onClick={() => setConciergeOpen(true)}
              className="px-3 py-1.5 rounded-md bg-[#F8F5ED] text-[#164B43] text-xs font-semibold shrink-0 cursor-pointer"
            >
              {t.nav.concierge}
            </button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.featuredProducts}
          </h2>
          <button
            onClick={() => setConsumerView('shop')}
            className="text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.slice(0, 4).map((prod) => {
            const fav = isFavorite(`prod:${prod.id}`);
            return (
              <article
                key={prod.id}
                className="vivora-card-lift bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="relative">
                  <MediaCard
                    src={prod.imageUrl}
                    alt={prod.name[locale]}
                    title={prod.name[locale]}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5">
                    <ShareButton
                      payload={{
                        kind: 'product',
                        id: prod.id,
                        title: prod.name[locale],
                        description: `${prod.brand} · ${formatVnd(prod.priceVnd, locale)}`,
                        image: prod.imageUrl,
                      }}
                      className="w-8 h-8 rounded-full"
                    />
                    <button
                      onClick={() => toggleFavorite(`prod:${prod.id}`)}
                      aria-label={fav ? t.smp03.saved : t.smp03.save}
                      className="vivora-btn-press w-8 h-8 rounded-full bg-[#FFFFFF]/90 dark:bg-[#111715]/90 flex items-center justify-center border border-[#222D2A]/10 cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${fav ? 'fill-[#9B3030] text-[#9B3030]' : 'text-[#222D2A] dark:text-[#EDEAE2]'}`} />
                    </button>
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                  <div>
                    <p className="text-[11px] text-[#6F7D79]">{prod.brand}</p>
                    <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] line-clamp-1">
                      {prod.name[locale]}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#164B43] dark:text-[#8EAEA0]">
                      {formatVnd(prod.priceVnd, locale)}
                    </span>
                    <button
                      onClick={() => addToCart(prod)}
                      className="px-2.5 py-1 rounded border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] text-[11px] font-semibold hover:bg-[#164B43] hover:text-[#F8F5ED] transition-colors cursor-pointer"
                    >
                      {t.sections.addToCart}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Academy & Careers Highlight Strip (SMP 03) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-xl bg-[#EFEBE1] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#164B43] dark:text-[#8EAEA0]">
                <GraduationCap className="w-4 h-4" />
                <span className="text-[11px] uppercase tracking-[0.14em] font-semibold">{t.nav.academy}</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                {t.academy.title}
              </h3>
              <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] leading-relaxed">
                {t.academy.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setConsumerView('academy')}
                className="px-3.5 py-2 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer"
              >
                {t.academy.tabs.catalog}
              </button>
              <button
                onClick={() => setConsumerView('academy')}
                className="px-3.5 py-2 rounded-md border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-xs font-medium cursor-pointer flex items-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                {t.academy.tabs.verify}
              </button>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-[#9E7C48] dark:text-[#D8B784]">
                <Award className="w-4 h-4" />
                <span className="text-[11px] uppercase tracking-[0.14em] font-semibold">{t.nav.careers}</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                {t.academy.careersTitle}
              </h3>
              <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] leading-relaxed">
                {t.academy.pathwayLabel}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setConsumerView('careers')}
                className="px-3.5 py-2 rounded-md bg-[#222D2A] text-[#F8F5ED] dark:bg-[#EDEAE2] dark:text-[#111715] text-xs font-semibold cursor-pointer"
              >
                {t.academy.tabs.careers}
              </button>
              <button
                onClick={() => setConsumerView('myLife')}
                className="px-3.5 py-2 rounded-md border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-xs font-medium cursor-pointer"
              >
                {t.smp03.academyEntries.passport}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Specialists, Membership & Journal Compact Row */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.featuredExperts}
          </h2>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            {professionals.slice(0, 4).map((pro) => (
              <button
                key={pro.id}
                onClick={() => openProviderProfile(pro.organizationId)}
                className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F8F5ED] dark:hover:bg-[#202A27] cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] flex items-center gap-1.5">
                    {pro.fullName}
                    {pro.verificationStatus === 'verified' && <CheckCircle2 className="w-3.5 h-3.5 text-[#1D634E] dark:text-[#79C4A8]" />}
                  </p>
                  <p className="text-[11px] text-[#6F7D79]">{pro.specialty[locale]}</p>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-[#6F7D79]">{pro.yearsExperience}y</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.membershipTitle}
            </h2>
          </div>
          <div className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-2.5">
            {MEMBERSHIP_TIERS.slice(0, 4).map((tier) => (
              <div key={tier.id} className="flex items-center justify-between text-xs border-b border-[#222D2A]/6 dark:border-[#EDEAE2]/6 pb-2 last:border-0 last:pb-0">
                <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{tier.name[locale]}</span>
                <span className="font-mono tabular-nums text-[#9E7C48] dark:text-[#D8B784]">{tier.multiplier}x</span>
              </div>
            ))}
            <button
              onClick={() => setConsumerView('membership')}
              className="w-full py-2 rounded-md border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] text-xs font-semibold cursor-pointer mt-1"
            >
              {t.sections.viewAll}
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.journalTitle}
          </h2>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            {articles.slice(0, 3).map((art) => (
              <div key={art.id} className="p-3.5 flex items-start justify-between gap-2.5 hover:bg-[#F8F5ED]/60 dark:hover:bg-[#202A27]/60 transition-colors">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#6F7D79]">{art.category}</p>
                  <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">{art.title[locale]}</p>
                  <p className="text-[11px] text-[#6F7D79] line-clamp-1 mt-0.5">{art.excerpt[locale]}</p>
                </div>
                <ShareButton
                  payload={{
                    kind: 'article',
                    id: art.id,
                    title: art.title[locale],
                    description: art.excerpt[locale],
                    image: '/images/vivora_og_thumbnail.jpg',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
