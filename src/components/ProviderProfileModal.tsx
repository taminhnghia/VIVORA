import { CheckCircle2, Clock, Lock, MapPin, ShieldCheck, X } from 'lucide-react';
import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { ShareButton } from './SocialShareModal.tsx';
import { VivoraAvatar } from './VivoraBrand.tsx';

export const ProviderProfileModal: React.FC = () => {
  const {
    locale,
    t,
    publicData,
    selectedProviderId,
    closeProviderProfile,
    openBooking,
  } = useApp();

  if (!selectedProviderId || !publicData) return null;

  const org = publicData.organizations.find((o) => o.id === selectedProviderId);
  if (!org) return null;

  const branches = publicData.branches.filter((b) => b.organizationId === org.id);
  const pros = publicData.professionals.filter((p) => p.organizationId === org.id);
  const services = publicData.services.filter((s) => s.organizationId === org.id);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111715]/55 flex items-center justify-center p-4"
      onClick={closeProviderProfile}
      role="dialog"
      aria-modal="true"
      aria-label={org.name}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] overflow-y-auto bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <VivoraAvatar
              sizeClass="w-11 h-11"
              initials={org.name.slice(0, 2).toUpperCase()}
              src={services[0]?.imageUrl || '/images/vivora_brand_avatar.jpg'}
            />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#6F7D79]">
                {t.smp03.providerProfile} · {org.industryCode}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">
                {org.name}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#53615D] dark:text-[#B5C1BC]">
                {org.verificationStatus === 'verified' ? (
                  <span className="inline-flex items-center gap-1 text-[#1D634E] dark:text-[#79C4A8] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {t.smp03.providerVerifiedBadge}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#9B6418] dark:text-[#E3BA78]">
                    <Lock className="w-3.5 h-3.5" />
                    {t.sections.regulatedLocked}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {org.operatingHours || t.smp03.providerHours}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <ShareButton
              payload={{
                kind: 'provider',
                id: org.id,
                title: org.name,
                description: org.description[locale],
                image: services[0]?.imageUrl || '/images/vivora_og_thumbnail.jpg',
              }}
            />
            <button
              onClick={closeProviderProfile}
              aria-label={t.common.close}
              className="p-1 text-[#6F7D79] hover:text-[#222D2A] dark:hover:text-[#EDEAE2] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] leading-relaxed">
            {org.description[locale]}
          </p>

          {branches.length > 0 && (
            <div>
              <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#6F7D79] mb-2">
                {t.smp03.providerBranches}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {branches.map((br) => (
                  <div
                    key={br.id}
                    className="p-3 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] border border-[#222D2A]/8 dark:border-[#EDEAE2]/8"
                  >
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{br.name}</p>
                    <p className="text-[11px] text-[#53615D] dark:text-[#B5C1BC] mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {br.address}, {br.city}
                    </p>
                    <p className="text-[11px] text-[#6F7D79] mt-0.5 tabular-nums">
                      {br.openTime} – {br.closeTime} · {br.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pros.length > 0 && (
            <div>
              <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#6F7D79] mb-2">
                {t.sections.featuredExperts}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {pros.map((pro) => (
                  <div
                    key={pro.id}
                    className="p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] flex items-center gap-1.5">
                        {pro.fullName}
                        {pro.verificationStatus === 'verified' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1D634E] dark:text-[#79C4A8]" />
                        )}
                      </p>
                      <p className="text-[11px] text-[#6F7D79]">{pro.specialty[locale]}</p>
                    </div>
                    <span className="text-[11px] tabular-nums text-[#53615D] dark:text-[#B5C1BC]">
                      {pro.yearsExperience}y
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs uppercase tracking-[0.12em] font-semibold text-[#6F7D79] mb-2">
              {t.smp03.providerServices}
            </h3>
            <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-lg overflow-hidden">
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 bg-[#FFFFFF] dark:bg-[#18201E]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                      {svc.name[locale]}
                    </p>
                    <p className="text-[11px] text-[#6F7D79] mt-0.5 tabular-nums">
                      {svc.durationMinutes} {t.sections.minutes} · {formatVnd(svc.priceVnd, locale)}
                    </p>
                  </div>
                  {svc.regulated ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#9B6418] dark:text-[#E3BA78]">
                      <Lock className="w-3 h-3" />
                      {t.sections.regulatedLocked}
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        closeProviderProfile();
                        openBooking(svc);
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer shrink-0"
                    >
                      {t.sections.bookNow}
                    </button>
                  )}
                </div>
              ))}
              {services.length === 0 && (
                <p className="px-4 py-5 text-xs text-[#6F7D79] text-center">{t.common.empty}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
