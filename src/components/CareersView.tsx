import { Briefcase, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { CareerListing } from '../shared/types.ts';

export const CareersView: React.FC = () => {
  const { locale, t, user, apiFetch, setAuthOpen, pushToast, dataRevision } = useApp();
  const [listings, setListings] = useState<CareerListing[]>([]);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());
  const [sharePassport, setSharePassport] = useState(true);

  const loadListings = useCallback(async () => {
    try {
      const data = await apiFetch<{ listings: CareerListing[] }>('/api/careers/listings');
      setListings(data.listings);
      if (user) {
        const my = await apiFetch<{ applications: { listingId: string }[] }>('/api/academy/my-learning');
        setAppliedIds(new Set(my.applications.map((a) => a.listingId)));
      }
    } catch {
      pushToast(t.common.error, 'error');
    }
  }, [apiFetch, pushToast, t.common.error, user]);

  useEffect(() => {
    void loadListings();
  }, [loadListings, dataRevision]);

  const handleApply = async (listingId: string) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    try {
      await apiFetch('/api/careers/apply', {
        method: 'POST',
        body: JSON.stringify({ listingId, sharePassport }),
      });
      setAppliedIds((prev) => new Set(prev).add(listingId));
      pushToast(t.academy.applied, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6">
      <div className="border-b border-[#222D2A]/12 dark:border-[#EDEAE2]/12 pb-5 space-y-2">
        <div className="text-[11px] uppercase tracking-[0.14em] text-[#164B43] dark:text-[#8EAEA0] font-semibold">
          {t.academy.careersTitle} · {t.academy.viecaiNote}
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
          {t.academy.careersTitle}
        </h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.academy.careersSubtitle}</p>
        <div className="pt-2 text-xs font-mono text-[#164B43] dark:text-[#8EAEA0]">
          {t.academy.pathwayLabel}
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-[#53615D] dark:text-[#B5C1BC] cursor-pointer">
        <input
          type="checkbox"
          checked={sharePassport}
          onChange={(e) => setSharePassport(e.target.checked)}
        />
        <span>{t.academy.sharePassportConsent}</span>
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((job) => {
          const applied = appliedIds.has(job.id);
          return (
            <article
              key={job.id}
              className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2 text-[11px] text-[#53615D] dark:text-[#8B9A94]">
                <span className="uppercase tracking-wider">{job.type.replace('_', ' ')}</span>
                <span>{job.source === 'viecai_adapter' ? 'ViecAI' : 'VIVORA Careers'}</span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{job.title[locale]}</h3>
                <div className="flex items-center gap-1.5 text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1">
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{job.companyName}</span>
                  {job.verifiedBusiness && <ShieldCheck className="w-3.5 h-3.5 text-[#164B43] dark:text-[#8EAEA0]" aria-hidden="true" />}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#53615D] dark:text-[#8B9A94] mt-1">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{job.city} · {job.compensationLabel}</span>
                </div>
              </div>
              <div className="mt-auto pt-3 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between">
                <span className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">
                  {job.requiredCredentialTypes.join(', ')}
                </span>
                {applied ? (
                  <span className="flex items-center gap-1 text-xs font-medium text-[#1D634E] dark:text-[#79C4A8]">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.academy.applied}</span>
                  </span>
                ) : (
                  <button
                    onClick={() => handleApply(job.id)}
                    className="px-3 py-1.5 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer whitespace-nowrap"
                  >
                    {t.academy.applyNow}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
