import { Archive, Check, Copy, Download, GraduationCap, Heart, Shield, UserPlus } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate, formatNumber, formatVnd } from '../i18n/index.ts';
import { ALL_ROLES_REGISTRY } from '../shared/masterData.ts';
import { CommunityEventsPanel } from './CommunityEventsPanel.tsx';
import { MirrorSkinPanel } from './MirrorSkinPanel.tsx';
import { SkillPassportPanel } from './SkillPassportPanel.tsx';
import type {
  CareDimension,
  CareRoutine,
  FamilyMember,
  LoyaltyAccount,
  LoyaltyTransaction,
} from '../shared/types.ts';

interface MyLifePayload {
  routines: CareRoutine[];
  family: FamilyMember[];
  loyalty: LoyaltyAccount;
  ledger: LoyaltyTransaction[];
}

export const MyLifeView: React.FC = () => {
  const {
    locale,
    t,
    user,
    roles,
    apiFetch,
    setAuthOpen,
    setActiveWorkspace,
    pushToast,
    logout,
    dataRevision,
    favorites,
    toggleFavorite,
    publicData,
    setConsumerView,
    openBooking,
    addToCart,
  } = useApp();

  const [tab, setTab] = useState<'routines' | 'saved' | 'family' | 'rewards' | 'passport' | 'mirror' | 'community' | 'privacy' | 'profile'>('routines');
  const [data, setData] = useState<MyLifePayload | null>(null);
  const [loading, setLoading] = useState(false);

  // Routine form
  const [rTitle, setRTitle] = useState('');
  const [rSchedule, setRSchedule] = useState('');
  const [rDim, setRDim] = useState<CareDimension>('beauty');

  // Family form
  const [fName, setFName] = useState('');
  const [fRel, setFRel] = useState<FamilyMember['relation']>('parent');

  // Privacy consent toggles
  const [cMarketing, setCMarketing] = useState(Boolean(user?.consents.marketing));
  const [cAnalytics, setCAnalytics] = useState(Boolean(user?.consents.analytics));

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const payload = await apiFetch<MyLifePayload>('/api/mylife');
      setData(payload);
    } catch {
      pushToast(t.common.error, 'error');
    } finally {
      setLoading(false);
    }
  }, [apiFetch, pushToast, t.common.error, user]);

  useEffect(() => {
    void loadData();
  }, [loadData, dataRevision]);

  useEffect(() => {
    if (user) {
      setCMarketing(user.consents.marketing);
      setCAnalytics(user.consents.analytics);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
          {t.myLife.title}
        </h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-3">{t.myLife.subtitle}</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            onClick={() => setAuthOpen(true)}
            className="px-5 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold cursor-pointer"
          >
            {t.nav.signIn}
          </button>
          <button
            onClick={() => setActiveWorkspace('demo')}
            className="px-5 py-2.5 rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-sm font-medium cursor-pointer"
          >
            {t.hero.demoCta}
          </button>
        </div>
      </div>
    );
  }

  const handleAddRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rTitle.trim() || !rSchedule.trim()) return;
    await apiFetch('/api/mylife/routines', {
      method: 'POST',
      body: JSON.stringify({ dimension: rDim, title: rTitle, schedule: rSchedule }),
    });
    setRTitle('');
    setRSchedule('');
    await loadData();
    pushToast(t.common.save, 'success');
  };

  const handleToggleRoutine = async (rt: CareRoutine) => {
    await apiFetch(`/api/mylife/routines/${rt.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completedToday: !rt.completedToday }),
    });
    await loadData();
  };

  const handleArchiveRoutine = async (rt: CareRoutine) => {
    await apiFetch(`/api/mylife/routines/${rt.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ archived: true }),
    });
    await loadData();
  };

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    await apiFetch('/api/mylife/family', {
      method: 'POST',
      body: JSON.stringify({ fullName: fName, relation: fRel, delegatedBooking: true }),
    });
    setFName('');
    await loadData();
    pushToast(t.common.save, 'success');
  };

  const handleRedeem = async () => {
    try {
      await apiFetch('/api/loyalty/redeem', {
        method: 'POST',
        body: JSON.stringify({ points: 100 }),
      });
      await loadData();
      pushToast(t.myLife.redeemPoints, 'success');
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  const handleSavePrivacy = async () => {
    await apiFetch('/api/privacy/consents', {
      method: 'PATCH',
      body: JSON.stringify({ marketing: cMarketing, analytics: cAnalytics }),
    });
    pushToast(t.common.save, 'success');
  };

  const handleExport = async () => {
    const exported = await apiFetch('/api/privacy/export');
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vivora-account-export-${user.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(t.myLife.exportData, 'success');
  };

  const dimensions: CareDimension[] = ['health', 'beauty', 'nutrition', 'activity', 'sleep', 'mental', 'family', 'lifestyle'];

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            {t.myLife.title}
          </h1>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-2">{t.myLife.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg overflow-x-auto">
          {(['routines', 'saved', 'family', 'rewards', 'passport', 'mirror', 'community', 'privacy', 'profile'] as const).map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                tab === k
                  ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]'
                  : 'text-[#53615D] dark:text-[#B5C1BC]'
              }`}
            >
              {k === 'passport'
                ? t.academy.passportTitle
                : k === 'saved'
                  ? `${t.smp03.saved} (${favorites.length})`
                  : k === 'mirror'
                    ? 'Mirror'
                    : k === 'community'
                      ? 'Events'
                      : t.myLife.tabs[k]}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className="py-12 text-sm text-[#6F7D79]">{t.common.loading}</div>
      ) : (
        <>
          {tab === 'saved' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6">
                <div className="space-y-2.5">
                  <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                    {t.smp03.savedServices}
                  </h2>
                  {favorites.filter((f) => f.startsWith('svc:')).length === 0 ? (
                    <p className="text-xs text-[#6F7D79] p-4 rounded-xl border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E]">
                      {t.smp03.savedEmpty}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 rounded-xl border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] overflow-hidden">
                      {(publicData?.services ?? [])
                        .filter((s) => favorites.includes(`svc:${s.id}`))
                        .map((s) => (
                          <div key={s.id} className="p-4 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.name[locale]}</p>
                              <p className="text-xs text-[#6F7D79] tabular-nums">{s.durationMinutes} {t.sections.minutes} · {formatVnd(s.priceVnd, locale)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => toggleFavorite(`svc:${s.id}`)} aria-label={t.smp03.saved} className="p-2 cursor-pointer">
                                <Heart className="w-4 h-4 fill-[#9B3030] text-[#9B3030]" />
                              </button>
                              <button onClick={() => openBooking(s)} className="px-3 py-1.5 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer">
                                {t.sections.bookNow}
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                    {t.smp03.savedProducts}
                  </h2>
                  {favorites.filter((f) => f.startsWith('prod:')).length === 0 ? (
                    <p className="text-xs text-[#6F7D79] p-4 rounded-xl border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E]">
                      {t.smp03.savedEmpty}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 rounded-xl border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] overflow-hidden">
                      {(publicData?.products ?? [])
                        .filter((p) => favorites.includes(`prod:${p.id}`))
                        .map((p) => (
                          <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{p.name[locale]}</p>
                              <p className="text-xs text-[#6F7D79] tabular-nums">{p.brand} · {formatVnd(p.priceVnd, locale)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => toggleFavorite(`prod:${p.id}`)} aria-label={t.smp03.saved} className="p-2 cursor-pointer">
                                <Heart className="w-4 h-4 fill-[#9B3030] text-[#9B3030]" />
                              </button>
                              <button onClick={() => addToCart(p)} className="px-3 py-1.5 rounded-md border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] text-xs font-semibold cursor-pointer">
                                {t.sections.addToCart}
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-3">
                <div className="p-5 rounded-xl border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#EFEBE1]/60 dark:bg-[#18201E] space-y-3">
                  <div className="flex items-center gap-2 text-[#164B43] dark:text-[#8EAEA0]">
                    <GraduationCap className="w-4 h-4" />
                    <h3 className="text-sm font-semibold">{t.smp03.learningSummary}</h3>
                  </div>
                  <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] leading-relaxed">
                    {t.academy.subtitle}
                  </p>
                  <button
                    onClick={() => setConsumerView('academy')}
                    className="w-full py-2 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer"
                  >
                    {t.academy.tabs.myLearning}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'routines' && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-4">
                <form
                  onSubmit={handleAddRoutine}
                  className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-4"
                >
                  <h2 className="text-lg font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                    {t.myLife.addRoutine}
                  </h2>
                  <div>
                    <label className="text-xs text-[#53615D] dark:text-[#B5C1BC] block mb-1">
                      {t.myLife.dimension}
                    </label>
                    <select
                      value={rDim}
                      onChange={(e) => setRDim(e.target.value as CareDimension)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    >
                      {dimensions.map((d) => (
                        <option key={d} value={d} className="bg-white dark:bg-[#18201E]">
                          {t.myLife.dimensions[d]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#53615D] dark:text-[#B5C1BC] block mb-1">
                      {t.myLife.routineTitle}
                    </label>
                    <input
                      value={rTitle}
                      onChange={(e) => setRTitle(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#53615D] dark:text-[#B5C1BC] block mb-1">
                      {t.myLife.routineSchedule}
                    </label>
                    <input
                      value={rSchedule}
                      onChange={(e) => setRSchedule(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                  >
                    {t.common.save}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {dimensions.map((d) => {
                    const count = (data?.routines ?? []).filter((r) => r.dimension === d).length;
                    return (
                      <div key={d} className="p-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-lg">
                        <div className="text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.dimensions[d]}</div>
                        <div className="font-mono text-lg font-medium text-[#164B43] dark:text-[#EDEAE2] tabular-nums mt-0.5">
                          {count}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                  {(data?.routines ?? []).map((rt) => (
                    <div key={rt.id} className="py-4 flex items-center justify-between gap-4">
                      <button
                        onClick={() => handleToggleRoutine(rt)}
                        className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                            rt.completedToday
                              ? 'bg-[#164B43] border-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:border-[#8EAEA0] dark:text-[#111715]'
                              : 'border-[#222D2A]/30 dark:border-[#EDEAE2]/30'
                          }`}
                        >
                          {rt.completedToday && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <div className={`text-sm font-medium ${rt.completedToday ? 'line-through text-[#6F7D79]' : 'text-[#222D2A] dark:text-[#EDEAE2]'}`}>
                            {rt.title}
                          </div>
                          <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-0.5">
                            {t.myLife.dimensions[rt.dimension]} · {rt.schedule}
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => handleArchiveRoutine(rt)}
                        aria-label={t.myLife.archive}
                        className="p-2 text-[#6F7D79] hover:text-[#9B3030] cursor-pointer"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'family' && (
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleAddFamily}
                  className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-4"
                >
                  <h2 className="text-lg font-semibold text-[#222D2A] dark:text-[#EDEAE2] flex items-center gap-2">
                    <UserPlus className="w-4 h-4" />
                    {t.myLife.addFamily}
                  </h2>
                  <p className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.familyNotice}</p>
                  <input
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder={t.auth.fullName}
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                  <select
                    value={fRel}
                    onChange={(e) => setFRel(e.target.value as FamilyMember['relation'])}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  >
                    <option value="parent" className="bg-white dark:bg-[#18201E]">Parent</option>
                    <option value="spouse" className="bg-white dark:bg-[#18201E]">Spouse</option>
                    <option value="child" className="bg-white dark:bg-[#18201E]">Child</option>
                    <option value="sibling" className="bg-white dark:bg-[#18201E]">Sibling</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                  >
                    {t.common.save}
                  </button>
                </form>
              </div>
              <div className="lg:col-span-7 divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border-y border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                {(data?.family ?? []).map((fm) => (
                  <div key={fm.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{fm.fullName}</div>
                      <div className="text-xs text-[#6F7D79] dark:text-[#8B9A94] mt-0.5">
                        {fm.relation} · {t.myLife.delegatedBooking} · {t.myLife.sensitiveSeparated}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#1D634E] dark:text-[#79C4A8]">{t.common.active}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'rewards' && data?.loyalty && (
            <div className="space-y-8">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                  <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.pointsBalance}</div>
                  <div className="font-mono text-3xl font-medium text-[#164B43] dark:text-[#D8B784] tabular-nums mt-2">
                    {formatNumber(data.loyalty.availablePoints, locale)} VP
                  </div>
                  <button
                    onClick={handleRedeem}
                    disabled={data.loyalty.availablePoints < 100}
                    className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg border border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] disabled:opacity-40 cursor-pointer"
                  >
                    {t.myLife.redeemPoints}
                  </button>
                </div>
                <div className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                  <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.annualSpend}</div>
                  <div className="font-mono text-2xl font-medium text-[#222D2A] dark:text-[#EDEAE2] tabular-nums mt-2">
                    {formatVnd(data.loyalty.annualEligibleSpendVnd, locale)}
                  </div>
                  <div className="text-xs text-[#6F7D79] mt-2 uppercase tracking-wider">{data.loyalty.tierId}</div>
                </div>
                <div className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                  <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.referralCode}</div>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <span className="font-mono text-xl font-medium text-[#164B43] dark:text-[#8EAEA0]">
                      {data.loyalty.referralCode}
                    </span>
                    <button
                      onClick={() => {
                        void navigator.clipboard?.writeText(data.loyalty.referralCode);
                        pushToast(t.common.copied, 'success');
                      }}
                      className="p-2 text-[#53615D] hover:text-[#164B43] cursor-pointer"
                      aria-label={t.common.copy}
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mb-4">
                  {t.myLife.ledgerTitle}
                </h2>
                <div className="overflow-x-auto border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E]">
                  <table className="w-full text-sm">
                    <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs text-[#6F7D79]">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">Date</th>
                        <th className="text-left px-4 py-3 font-medium">Description</th>
                        <th className="text-right px-4 py-3 font-medium">VP</th>
                        <th className="text-right px-4 py-3 font-medium">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                      {data.ledger.map((tx) => (
                        <tr key={tx.id}>
                          <td className="px-4 py-3 text-xs text-[#6F7D79] whitespace-nowrap">
                            {formatDate(tx.createdAt, locale)}
                          </td>
                          <td className="px-4 py-3 text-[#222D2A] dark:text-[#EDEAE2]">{tx.description[locale]}</td>
                          <td className={`px-4 py-3 text-right font-mono tabular-nums ${tx.pointsDelta >= 0 ? 'text-[#1D634E] dark:text-[#79C4A8]' : 'text-[#9B3030] dark:text-[#E38B85]'}`}>
                            {tx.pointsDelta >= 0 ? '+' : ''}{tx.pointsDelta}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[#222D2A] dark:text-[#EDEAE2]">
                            {tx.balanceAfter}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="max-w-2xl p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-5">
              <div className="flex items-center gap-2 text-[#164B43] dark:text-[#8EAEA0]">
                <Shield className="w-5 h-5" />
                <h2 className="text-lg font-semibold">{t.myLife.privacyTitle}</h2>
              </div>
              <label className="flex items-center justify-between gap-4 py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 cursor-pointer">
                <span className="text-sm">{t.myLife.consentMarketing}</span>
                <input type="checkbox" checked={cMarketing} onChange={(e) => setCMarketing(e.target.checked)} className="w-4 h-4 accent-[#164B43]" />
              </label>
              <label className="flex items-center justify-between gap-4 py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 cursor-pointer">
                <span className="text-sm">{t.myLife.consentAnalytics}</span>
                <input type="checkbox" checked={cAnalytics} onChange={(e) => setCAnalytics(e.target.checked)} className="w-4 h-4 accent-[#164B43]" />
              </label>
              <div className="flex items-center justify-between gap-4 py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                <span className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.myLife.consentCareSep}</span>
                <span className="text-xs font-medium text-[#1D634E] dark:text-[#79C4A8]">{t.common.active}</span>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={handleSavePrivacy}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                >
                  {t.myLife.savePreferences}
                </button>
                <button
                  onClick={handleExport}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.myLife.exportData}
                </button>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="max-w-2xl p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] flex items-center justify-center font-display text-2xl font-semibold">
                  {user.avatarInitials}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{user.fullName}</h2>
                  <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{user.email}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-sm space-y-2">
                <div className="text-xs text-[#6F7D79]">Assigned role profiles</div>
                <div className="space-y-1">
                  {roles.map((rid) => {
                    const def = ALL_ROLES_REGISTRY.find((r) => r.id === rid);
                    return (
                      <div key={rid} className="text-sm text-[#222D2A] dark:text-[#EDEAE2]">
                        {rid} · {def?.name[locale] ?? rid}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => setActiveWorkspace('demo')}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer"
                >
                  {t.auth.switchAccount}
                </button>
                <button
                  onClick={() => void logout()}
                  className="px-4 py-2 text-xs font-medium rounded-lg text-[#9B3030] border border-[#9B3030]/30 cursor-pointer"
                >
                  {t.auth.logout}
                </button>
              </div>
            </div>
          )}

          {tab === 'passport' && <SkillPassportPanel />}
          {tab === 'mirror' && <MirrorSkinPanel />}
          {tab === 'community' && <CommunityEventsPanel />}
        </>
      )}
    </div>
  );
};
