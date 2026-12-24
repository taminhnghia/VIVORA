import { Award, ShieldCheck } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { CredentialRecord, SkillPassport } from '../shared/types.ts';
import { QrMatrix } from './QrMatrix.tsx';

interface PassportPayload {
  passport: SkillPassport;
  practicalHoursTotal: number;
  completedCourses: number;
  credentials: CredentialRecord[];
}

export const SkillPassportPanel: React.FC = () => {
  const { locale, t, apiFetch, pushToast, dataRevision } = useApp();
  const [data, setData] = useState<PassportPayload | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<PassportPayload>('/api/passport');
      setData(res);
    } catch {
      pushToast(t.common.error, 'error');
    }
  }, [apiFetch, pushToast, t.common.error]);

  useEffect(() => {
    void load();
  }, [load, dataRevision]);

  const updatePrivacy = async (patch: Partial<Pick<SkillPassport, 'employerAccessEnabled' | 'showPublicHolderName' | 'showPracticalHours'>>) => {
    try {
      const res = await apiFetch<{ passport: SkillPassport }>('/api/passport/privacy', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setData((prev) => (prev ? { ...prev, passport: res.passport } : prev));
      pushToast(t.common.save, 'success');
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  if (!data) {
    return <div className="py-8 text-xs text-[#53615D]">{t.common.loading}</div>;
  }

  const { passport } = data;

  return (
    <div className="space-y-5">
      <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.academy.passportTitle}</h2>
            <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-0.5">{t.academy.passportSubtitle}</p>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums">
            <span>{data.completedCourses} courses</span>
            <span>{data.practicalHoursTotal}h {t.academy.practicalHours}</span>
            <span>{data.credentials.length} credentials</span>
          </div>
        </div>

        <div className="pt-3 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-2 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={passport.employerAccessEnabled}
              onChange={(e) => updatePrivacy({ employerAccessEnabled: e.target.checked })}
            />
            <span>{t.academy.employerAccess}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={passport.showPublicHolderName}
              onChange={(e) => updatePrivacy({ showPublicHolderName: e.target.checked })}
            />
            <span>{t.academy.showNamePublic}</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={passport.showPracticalHours}
              onChange={(e) => updatePrivacy({ showPracticalHours: e.target.checked })}
            />
            <span>{t.academy.showPractical}</span>
          </label>
        </div>
      </div>

      {/* Credentials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.credentials.map((cred) => (
          <div
            key={cred.id}
            className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] flex gap-4"
          >
            <QrMatrix token={cred.qrToken} size={76} />
            <div className="text-xs space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[#164B43] dark:text-[#8EAEA0] font-mono font-semibold">
                <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{cred.credentialCode}</span>
              </div>
              <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2] line-clamp-2">{cred.courseTitle[locale]}</div>
              <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{cred.issuerName} · {cred.issueDate}</div>
              <div className={`text-[11px] font-medium ${cred.status === 'revoked' ? 'text-[#9B3030] dark:text-[#E38B85]' : 'text-[#1D634E] dark:text-[#79C4A8]'}`}>
                {cred.status === 'revoked' ? t.academy.credentialRevoked : t.academy.credentialActive}
              </div>
              {cred.isDemoSynthetic && (
                <div className="text-[10px] text-[#9B6418] dark:text-[#E3BA78] flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Demo synthetic — invalid for real-world licensing</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Experience / Internships / Portfolio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg space-y-2">
          <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">Experience</div>
          {passport.workExperience.length === 0 ? (
            <div className="text-[#53615D]">{t.common.empty}</div>
          ) : (
            passport.workExperience.map((w, i) => (
              <div key={i}>
                <div className="font-medium">{w.role}</div>
                <div className="text-[11px] text-[#53615D]">{w.org} · {w.period}</div>
              </div>
            ))
          )}
        </div>
        <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg space-y-2">
          <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">Internships</div>
          {passport.internships.length === 0 ? (
            <div className="text-[#53615D]">{t.common.empty}</div>
          ) : (
            passport.internships.map((it, i) => (
              <div key={i}>
                <div className="font-medium">{it.title}</div>
                <div className="text-[11px] text-[#53615D]">{it.org} · {it.period} · {it.status}</div>
              </div>
            ))
          )}
        </div>
        <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg space-y-2">
          <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">Portfolio</div>
          {passport.portfolioItems.length === 0 ? (
            <div className="text-[#53615D]">{t.common.empty}</div>
          ) : (
            passport.portfolioItems.map((pf, i) => (
              <div key={i}>
                <div className="font-medium">{pf.title}</div>
                <div className="text-[11px] text-[#53615D]">{pf.category}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
