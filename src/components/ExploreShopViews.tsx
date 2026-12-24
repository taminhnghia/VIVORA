import { Lock, Search, ShieldCheck } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { MEMBERSHIP_TIERS, SUBSCRIPTION_PASSES } from '../shared/masterData.ts';
import { MediaCard } from './MediaCard.tsx';

export const ExploreView: React.FC = () => {
  const { locale, t, publicData, searchQuery, setSearchQuery, openBooking } = useApp();
  const [filterMode, setFilterMode] = useState<'all' | 'verified' | 'bookable'>('all');

  const services = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (publicData?.services ?? []).filter((srv) => {
      if (filterMode === 'bookable' && srv.regulated) return false;
      if (filterMode === 'verified') {
        const org = publicData?.organizations.find((o) => o.id === srv.organizationId);
        if (org?.verificationStatus !== 'verified') return false;
      }
      if (!q) return true;
      return (
        srv.name[locale].toLowerCase().includes(q) ||
        srv.description[locale].toLowerCase().includes(q) ||
        srv.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [publicData, searchQuery, locale, filterMode]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-14 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.nav.explore}
          </h1>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2">
            {t.sections.featuredServicesSub}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-lg min-w-[260px]">
            <Search className="w-4 h-4 text-[#6F7D79]" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full bg-transparent text-sm focus:outline-none text-[#222D2A] dark:text-[#EDEAE2]"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg">
            {(
              [
                { id: 'all', label: t.common.all },
                { id: 'bookable', label: t.sections.availableToday },
                { id: 'verified', label: t.sections.verifiedLabel },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  filterMode === tab.id
                    ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]'
                    : 'text-[#53615D] dark:text-[#B5C1BC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services Grid */}
      {services.length === 0 ? (
        <div className="py-16 text-center border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E]">
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.common.empty}</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setFilterMode('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer"
          >
            {t.common.reset}
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => {
            const org = publicData?.organizations.find((o) => o.id === srv.organizationId);
            return (
              <article
                key={srv.id}
                className="flex flex-col bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden"
              >
                <MediaCard src={srv.imageUrl} alt={srv.name[locale]} title={srv.name[locale]} aspectClass="aspect-[4/3]" />
                <div className="p-5 flex flex-col flex-1">
                  <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] flex items-center gap-1.5 mb-2">
                    <span className="truncate">{org?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{srv.durationMinutes} {t.sections.minutes}</span>
                    {org?.sponsored && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{t.sections.sponsoredLabel}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-snug">
                    {srv.name[locale]}
                  </h2>
                  <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 flex-1">{srv.description[locale]}</p>
                  <div className="mt-5 pt-4 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex items-center justify-between gap-3">
                    <span className="font-mono text-base font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                      {formatVnd(srv.priceVnd, locale)}
                    </span>
                    {srv.regulated ? (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-[#9B6418] dark:text-[#E3BA78]">
                        <Lock className="w-3.5 h-3.5" />
                        {t.sections.regulatedLocked}
                      </span>
                    ) : (
                      <button
                        onClick={() => openBooking(srv)}
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer whitespace-nowrap"
                      >
                        {t.sections.bookNow}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Verified Professionals */}
      <section>
        <h2 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-6">
          {t.sections.featuredExperts}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {(publicData?.professionals ?? []).map((pro) => (
            <div
              key={pro.id}
              className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] flex items-center justify-center font-display text-lg font-semibold shrink-0">
                {pro.initials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2] truncate">
                    {pro.fullName}
                  </h3>
                  {pro.verificationStatus === 'verified' && (
                    <ShieldCheck className="w-4 h-4 text-[#164B43] dark:text-[#8EAEA0] shrink-0" aria-label={t.sections.verifiedLabel} />
                  )}
                </div>
                <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1">{pro.specialty[locale]}</p>
                <p className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-1.5">
                  {pro.credentialLabel[locale]} · {pro.yearsExperience}y
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Active Promotions */}
      <section>
        <h2 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-6">
          {t.sections.promotionsTitle}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(publicData?.promotions ?? []).map((promo) => (
            <div
              key={promo.id}
              className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl"
            >
              <div className="font-mono text-sm font-medium text-[#164B43] dark:text-[#D8B784]">
                {promo.code} · {promo.templateCode}
              </div>
              <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-2">
                {promo.name[locale]}
              </h3>
              <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1.5">{promo.description[locale]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const ShopView: React.FC = () => {
  const { locale, t, publicData, addToCart, setCartOpen, cart } = useApp();
  const [category, setCategory] = useState<string>('all');

  const products = (publicData?.products ?? []).filter(
    (p) => category === 'all' || p.category === category
  );
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.commerce.title}
          </h1>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2">{t.commerce.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg">
            {['all', 'skincare', 'wellness', 'nutrition'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                  category === cat
                    ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]'
                    : 'text-[#53615D] dark:text-[#B5C1BC]'
                }`}
              >
                {cat === 'all' ? t.common.all : cat}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer tabular-nums"
          >
            {t.nav.cart} ({cartCount})
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {products.map((prd) => (
          <article
            key={prd.id}
            className="flex flex-col bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden"
          >
            <MediaCard src={prd.imageUrl} alt={prd.name[locale]} title={prd.name[locale]} aspectClass="aspect-[4/3]" />
            <div className="p-5 flex flex-col flex-1">
              <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mb-1.5 flex items-center gap-1.5">
                <span>{prd.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{prd.sku}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t.sections.inStock}: {prd.stockQty}</span>
              </div>
              <h2 className="text-lg font-semibold text-[#222D2A] dark:text-[#EDEAE2] leading-snug">
                {prd.name[locale]}
              </h2>
              <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2">{prd.description[locale]}</p>
              <p className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-3 flex-1">
                {t.commerce.ingredients}: {prd.ingredientsSummary[locale]}
              </p>
              <div className="mt-5 pt-4 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex items-center justify-between gap-3">
                <span className="font-mono text-base font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                  {formatVnd(prd.priceVnd, locale)}
                </span>
                {prd.regulated ? (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#9B6418] dark:text-[#E3BA78]">
                    <Lock className="w-3.5 h-3.5" />
                    {t.sections.regulatedLocked}
                  </span>
                ) : (
                  <button
                    onClick={() => addToCart(prd)}
                    disabled={prd.stockQty <= 0}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] disabled:opacity-40 cursor-pointer"
                  >
                    {t.sections.addToCart}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const MembershipView: React.FC = () => {
  const { locale, t, publicData } = useApp();

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-16 pb-20">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
          {t.sections.membershipTitle}
        </h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2 max-w-[65ch]">
          {t.brand.syntheticNotice}
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MEMBERSHIP_TIERS.map((tier) => (
          <div
            key={tier.id}
            className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl flex flex-col"
          >
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                {tier.name[locale]}
              </h2>
              <span className="font-mono text-sm font-medium text-[#164B43] dark:text-[#D8B784] tabular-nums">
                {tier.multiplier}x VP
              </span>
            </div>
            <div className="font-mono text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-1 tabular-nums">
              {tier.minAnnualSpendVnd === 0 ? 'Default' : formatVnd(tier.minAnnualSpendVnd, locale)} / yr · {tier.discountPercent}%
            </div>
            <ul className="mt-5 space-y-2 text-sm text-[#53615D] dark:text-[#B5C1BC] flex-1">
              {tier.benefits[locale].map((b) => (
                <li key={b} className="pb-2 border-b border-[#222D2A]/6 dark:border-[#EDEAE2]/6 last:border-0">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-6">
          <h2 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            VIVORA Pass
          </h2>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-1">
            {publicData?.appMode === 'official'
              ? t.admin.envWarning
              : t.brand.demoBanner}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUBSCRIPTION_PASSES.map((pass) => (
            <div
              key={pass.id}
              className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-mono text-[11px] text-[#6F7D79] dark:text-[#8B9A94]">{pass.code}</div>
                <h3 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{pass.title}</h3>
                <div className="text-xs text-[#9B6418] dark:text-[#E3BA78] mt-1">{t.sections.regulatedLocked}</div>
              </div>
              <div className="font-mono text-sm font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums">
                {formatVnd(pass.priceVnd, locale)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
