import { ArrowRight, Lock, Search } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate, formatVnd } from '../i18n/index.ts';
import { INDUSTRIES_36, MEMBERSHIP_TIERS } from '../shared/masterData.ts';
import { MediaCard } from './MediaCard.tsx';

export const ConsumerHome: React.FC = () => {
  const {
    locale,
    t,
    publicData,
    setConsumerView,
    setActiveWorkspace,
    setSearchQuery,
    openBooking,
    addToCart,
    pushToast,
  } = useApp();

  const [heroInput, setHeroInput] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | 'active' | 'regulated'>('all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(heroInput.trim());
    setConsumerView('explore');
  };

  const filteredIndustries = INDUSTRIES_36.filter((ind) => {
    if (catFilter === 'active') return ind.active;
    if (catFilter === 'regulated') return ind.regulated;
    return true;
  });

  const bookableServices = (publicData?.services ?? []).slice(0, 3);
  const featuredProducts = (publicData?.products ?? []).filter((p) => !p.regulated).slice(0, 3);

  return (
    <div className="space-y-20 md:space-y-24 pb-16">
      {/* 1. Editorial Split Hero */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8 md:pt-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] text-[#164B43] dark:text-[#8EAEA0] mb-5">
                {t.hero.kicker}
              </p>
              <h1
                className="font-display font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4.25rem)' }}
              >
                {t.hero.headline}
              </h1>
              <p className="mt-6 text-base md:text-lg leading-relaxed text-[#53615D] dark:text-[#B5C1BC] max-w-[54ch]">
                {t.hero.subheadline}
              </p>

              {/* Intelligent Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 flex items-center gap-2 p-1.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl max-w-xl"
              >
                <Search className="w-4 h-4 ml-3 text-[#6F7D79] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full bg-transparent text-sm py-2.5 px-1 text-[#222D2A] dark:text-[#EDEAE2] placeholder:text-[#6F7D79] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold hover:bg-[#103A34] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.searchCta}
                </button>
              </form>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => setConsumerView('explore')}
                className="px-5 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-medium hover:bg-[#103A34] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>{t.hero.exploreCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                onClick={() => setActiveWorkspace('demo')}
                className="px-5 py-2.5 rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-sm font-medium text-[#222D2A] dark:text-[#EDEAE2] hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] transition-colors cursor-pointer"
              >
                {t.hero.demoCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <MediaCard
              src="/src/assets/images/vivora_hero_sanctuary_1798098545762.jpg"
              alt="VIVORA Wellness Sanctuary"
              title="VIVORA Sanctuary"
              aspectClass="aspect-[16/11] lg:h-full lg:min-h-[460px]"
              className="rounded-xl"
            />
          </div>
        </div>

        {/* Full-width 4-column Foundation Strip below the hero split */}
        <div className="mt-10 pt-6 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#8EAEA0] tabular-nums">36</div>
            <div className="text-[#53615D] dark:text-[#B5C1BC] mt-1">{t.hero.trust1}</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#8EAEA0] tabular-nums">36</div>
            <div className="text-[#53615D] dark:text-[#B5C1BC] mt-1">{t.hero.trust2}</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#8EAEA0] tabular-nums">5</div>
            <div className="text-[#53615D] dark:text-[#B5C1BC] mt-1">{t.hero.trust3}</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium text-[#164B43] dark:text-[#8EAEA0] tabular-nums">100%</div>
            <div className="text-[#53615D] dark:text-[#B5C1BC] mt-1">{t.hero.trust4}</div>
          </div>
        </div>
      </section>

      {/* 2. Featured Bookable Services (3-col uniform grid) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.featuredServices}
            </h2>
            <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2">{t.sections.featuredServicesSub}</p>
          </div>
          <button
            onClick={() => setConsumerView('explore')}
            className="text-sm font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.sections.viewAll} →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {bookableServices.map((srv) => {
            const org = publicData?.organizations.find((o) => o.id === srv.organizationId);
            return (
              <article
                key={srv.id}
                className="flex flex-col bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden"
              >
                <MediaCard src={srv.imageUrl} alt={srv.name[locale]} title={srv.name[locale]} aspectClass="aspect-[4/3]" />
                <div className="p-5 flex flex-col flex-1">
                  <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] flex items-center gap-1.5 mb-2">
                    <span className="truncate">{org?.name ?? 'VIVORA Partner'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">{srv.durationMinutes} {t.sections.minutes}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-snug">
                    {srv.name[locale]}
                  </h3>
                  <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 line-clamp-2 flex-1">
                    {srv.description[locale]}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex items-center justify-between gap-3">
                    <span className="font-mono text-base font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                      {formatVnd(srv.priceVnd, locale)}
                    </span>
                    <button
                      onClick={() => openBooking(srv)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] hover:bg-[#103A34] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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

      {/* 3. Industry Taxonomy (36 groups with compliance gates) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.categories}
            </h2>
            <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 max-w-[68ch]">
              {t.sections.categoriesSub}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg shrink-0">
            {(
              [
                { id: 'all', label: t.common.all },
                { id: 'active', label: t.common.active },
                { id: 'regulated', label: t.sections.regulatedLocked },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCatFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  catFilter === tab.id
                    ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]'
                    : 'text-[#53615D] dark:text-[#B5C1BC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 pt-6">
          {filteredIndustries.map((ind) => (
            <button
              key={ind.code}
              onClick={() => {
                if (ind.regulated) {
                  pushToast(t.sections.regulatedLocked, 'info');
                } else {
                  setSearchQuery(ind.label[locale]);
                  setConsumerView('explore');
                }
              }}
              className="text-left py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 hover:border-[#164B43] dark:hover:border-[#8EAEA0] transition-colors flex items-start justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="font-mono text-[11px] text-[#6F7D79] dark:text-[#8B9A94]">{ind.code}</div>
                <div className="text-sm font-medium text-[#222D2A] dark:text-[#EDEAE2] mt-0.5 leading-snug">
                  {ind.label[locale]}
                </div>
              </div>
              {ind.regulated && <Lock className="w-3.5 h-3.5 text-[#9B6418] dark:text-[#E3BA78] shrink-0 mt-1" aria-label={t.sections.regulatedLocked} />}
            </button>
          ))}
        </div>
      </section>

      {/* 4. Curated Shop Essentials + Active Promotions */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.sections.featuredProducts}
          </h2>
          <button
            onClick={() => setConsumerView('shop')}
            className="text-sm font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
          >
            {t.sections.viewAll} →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {featuredProducts.map((prd) => (
            <article
              key={prd.id}
              className="flex flex-col bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden"
            >
              <MediaCard src={prd.imageUrl} alt={prd.name[locale]} title={prd.name[locale]} aspectClass="aspect-[4/3]" />
              <div className="p-5 flex flex-col flex-1">
                <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mb-1.5">
                  {prd.brand} · {prd.sku}
                </div>
                <h3 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-snug">
                  {prd.name[locale]}
                </h3>
                <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-2 line-clamp-2 flex-1">
                  {prd.ingredientsSummary[locale]}
                </p>
                <div className="mt-5 pt-4 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex items-center justify-between">
                  <span className="font-mono text-base font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                    {formatVnd(prd.priceVnd, locale)}
                  </span>
                  <button
                    onClick={() => addToCart(prd)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] hover:bg-[#164B43] hover:text-[#F8F5ED] dark:hover:bg-[#8EAEA0] dark:hover:text-[#111715] transition-colors cursor-pointer"
                  >
                    {t.sections.addToCart}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Membership Tiers & Editorial Journal */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6">
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {t.sections.membershipTitle}
            </h2>
            <button
              onClick={() => setConsumerView('membership')}
              className="text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline cursor-pointer"
            >
              {t.sections.viewAll} →
            </button>
          </div>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
            {MEMBERSHIP_TIERS.map((tier) => (
              <div key={tier.id} className="py-3.5 flex items-center justify-between gap-4 text-sm">
                <div>
                  <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{tier.name[locale]}</span>
                  <span className="text-[#6F7D79] dark:text-[#8B9A94] ml-2 text-xs">
                    {tier.multiplier}x VP · {tier.discountPercent}%
                  </span>
                </div>
                <span className="font-mono text-xs text-[#53615D] dark:text-[#B5C1BC] tabular-nums">
                  {tier.minAnnualSpendVnd === 0 ? 'Default' : formatVnd(tier.minAnnualSpendVnd, locale)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <h2 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-6">
            {t.sections.journalTitle}
          </h2>
          <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
            {(publicData?.articles ?? []).map((art) => (
              <article key={art.id} className="py-4">
                <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mb-1">
                  {art.category} · {formatDate(art.publishedAt, locale)} · {art.readMinutes} {t.sections.minutes}
                </div>
                <h3 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{art.title[locale]}</h3>
                <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-1">{art.excerpt[locale]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
