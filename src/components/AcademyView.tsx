import {
  Award,
  BookOpen,
  CheckCircle2,
  Copy,
  GraduationCap,
  Lock,
  MessageSquare,
  QrCode,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { CREDENTIAL_TYPES_5, EDUCATION_ACADEMIES_8 } from '../shared/masterData.ts';
import type {
  Course,
  CourseEnrollment,
  CredentialRecord,
  EducationModel,
  EducationOrganization,
  InstructorProfile,
  ScholarshipProgram,
} from '../shared/types.ts';
import { MediaCard } from './MediaCard.tsx';
import { QrMatrix } from './QrMatrix.tsx';

interface CatalogPayload {
  academies: EducationOrganization[];
  instructors: InstructorProfile[];
  courses: Course[];
  scholarships: ScholarshipProgram[];
}

interface PublicCredentialView {
  credentialCode: string;
  qrToken: string;
  courseTitle: Record<string, string>;
  holderDisplayName: string;
  issuerName: string;
  issuerAuthorizationRef: string;
  credentialType: string;
  issueDate: string;
  expiryDate?: string;
  status: 'active' | 'expired' | 'revoked';
  revokedReason?: string;
  practicalHoursLogged?: number;
  isDemoSynthetic: boolean;
  realWorldValid: boolean;
  auditHistory: { action: string; actorName: string; note: string; timestamp: string }[];
}

export const AcademyView: React.FC = () => {
  const { locale, t, user, apiFetch, setAuthOpen, pushToast, setConsumerView, dataRevision, bumpRevision, verifyDeepLink, clearVerifyDeepLink } = useApp();
  const [tab, setTab] = useState<'catalog' | 'myLearning' | 'verify' | 'scholarships'>(verifyDeepLink ? 'verify' : 'catalog');
  const [modelFilter, setModelFilter] = useState<'all' | EducationModel>('all');
  const [academyFilter, setAcademyFilter] = useState<string>('all');
  const [catalog, setCatalog] = useState<CatalogPayload | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Enrollment modal state
  const [enrollTarget, setEnrollTarget] = useState<Course | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // My Learning state
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [myCreds, setMyCreds] = useState<CredentialRecord[]>([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [assistantQ, setAssistantQ] = useState('');
  const [assistantReply, setAssistantReply] = useState<{ mode: string; reply: string } | null>(null);

  // QR Verify state
  const [verifyCode, setVerifyCode] = useState('VIV-CRED-2026-0001');
  const [verifiedCred, setVerifiedCred] = useState<PublicCredentialView | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await apiFetch<CatalogPayload>('/api/academy/catalog');
      setCatalog(data);
    } catch {
      pushToast(t.common.error, 'error');
    }
  }, [apiFetch, pushToast, t.common.error]);

  const loadMyLearning = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiFetch<{ enrollments: CourseEnrollment[]; credentials: CredentialRecord[] }>('/api/academy/my-learning');
      setEnrollments(data.enrollments);
      setMyCreds(data.credentials);
      if (data.enrollments.length > 0 && !selectedEnrollmentId) {
        setSelectedEnrollmentId(data.enrollments[0].id);
      }
    } catch {
      // Ignore unauthorized
    }
  }, [apiFetch, selectedEnrollmentId, user]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog, dataRevision]);

  useEffect(() => {
    if (tab === 'myLearning') void loadMyLearning();
  }, [tab, loadMyLearning, dataRevision]);

  useEffect(() => {
    if (!verifyDeepLink) return;
    setTab('verify');
    setVerifyCode(verifyDeepLink);
    apiFetch<PublicCredentialView>(`/api/credentials/verify/${encodeURIComponent(verifyDeepLink)}`)
      .then((res) => {
        setVerifiedCred(res);
        setVerifyError(null);
      })
      .catch(() => {
        setVerifiedCred(null);
        setVerifyError('CREDENTIAL_NOT_FOUND');
      })
      .finally(() => {
        clearVerifyDeepLink();
      });
  }, [apiFetch, clearVerifyDeepLink, verifyDeepLink]);

  const filteredCourses = (catalog?.courses ?? []).filter((c) => {
    if (modelFilter !== 'all' && c.model !== modelFilter) return false;
    if (academyFilter !== 'all' && c.academyKey !== academyFilter) return false;
    return true;
  });

  const comparedCourses = (catalog?.courses ?? []).filter((c) => compareIds.includes(c.id));

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleEnroll = async () => {
    if (!enrollTarget) return;
    if (!user) {
      setEnrollTarget(null);
      setAuthOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ enrollment: CourseEnrollment; promo: { finalTuitionVnd: number; discountVnd: number } }>('/api/academy/enroll', {
        method: 'POST',
        body: JSON.stringify({ courseId: enrollTarget.id, promotionCode: promoCode.trim() || undefined }),
      });
      pushToast(`${t.academy.enrolled} · ${formatVnd(res.promo.finalTuitionVnd, locale)}`, 'success');
      setEnrollTarget(null);
      setPromoCode('');
      setTab('myLearning');
      setSelectedEnrollmentId(res.enrollment.id);
      bumpRevision();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteLesson = async (lessonId: string) => {
    try {
      await apiFetch(`/api/academy/lessons/${lessonId}/complete`, { method: 'POST' });
      pushToast(t.academy.lessonComplete, 'success');
      await loadMyLearning();
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  const handleLogPractical = async (enrollmentId: string) => {
    try {
      await apiFetch(`/api/academy/enrollments/${enrollmentId}/practical-log`, {
        method: 'POST',
        body: JSON.stringify({ hours: 2 }),
      });
      pushToast(`+2h · ${t.academy.practicalHours}`, 'success');
      await loadMyLearning();
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  const handleSubmitQuiz = async (lessonId: string, qIds: string[]) => {
    const answers = qIds.map((id) => quizAnswers[id] ?? -1);
    try {
      const res = await apiFetch<{ result: { scorePct: number; passed: boolean } }>(`/api/academy/quizzes/${lessonId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      pushToast(`${t.academy.quizScore}: ${res.result.scorePct}%`, res.result.passed ? 'success' : 'error');
      await loadMyLearning();
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  const handleVerify = async (codeToCheck?: string) => {
    const code = (codeToCheck ?? verifyCode).trim();
    if (!code) return;
    setVerifyError(null);
    try {
      const res = await apiFetch<{ credential: PublicCredentialView }>(`/api/credentials/verify/${encodeURIComponent(code)}`);
      setVerifiedCred(res.credential);
    } catch {
      setVerifiedCred(null);
      setVerifyError(t.common.empty);
    }
  };

  const handleAskAssistant = async () => {
    if (!assistantQ.trim()) return;
    try {
      const res = await apiFetch<{ mode: string; reply: string }>('/api/ai/learning', {
        method: 'POST',
        body: JSON.stringify({ message: assistantQ, locale }),
      });
      setAssistantReply(res);
    } catch {
      pushToast(t.common.error, 'error');
    }
  };

  const activeEnrollment = enrollments.find((e) => e.id === selectedEnrollmentId);
  const activeCourse = activeEnrollment ? catalog?.courses.find((c) => c.id === activeEnrollment.courseId) : undefined;
  const credLabel = (id: string) => CREDENTIAL_TYPES_5.find((x) => x.id === id)?.label[locale] ?? id;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6">
      {/* Compact Header Strip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222D2A]/12 dark:border-[#EDEAE2]/12 pb-5">
        <div className="max-w-2xl">
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#164B43] dark:text-[#8EAEA0] font-semibold">
            {t.academy.title}
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-1">
            {t.academy.title}
          </h1>
          <p className="text-sm text-[#53615D] dark:text-[#B5C1BC] mt-1.5">{t.academy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-b md:border-b-0 border-[#222D2A]/10">
          {(
            [
              { id: 'catalog', label: t.academy.tabs.catalog, icon: BookOpen },
              { id: 'myLearning', label: t.academy.tabs.myLearning, icon: GraduationCap },
              { id: 'verify', label: t.academy.tabs.verify, icon: QrCode },
              { id: 'scholarships', label: t.academy.tabs.scholarships, icon: Sparkles },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715]'
                    : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#EFEBE1] dark:hover:bg-[#202A27]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setConsumerView('careers')}
            className="px-3 py-2 text-xs font-medium text-[#164B43] dark:text-[#8EAEA0] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.academy.tabs.careers} →
          </button>
        </div>
      </div>

      {/* CATALOG TAB */}
      {tab === 'catalog' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'vivora_operated', 'partner_academy', 'corporate_internal'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setModelFilter(m)}
                  className={`px-2.5 py-1.5 text-xs rounded border whitespace-nowrap shrink-0 cursor-pointer ${
                    modelFilter === m
                      ? 'bg-[#222D2A] text-[#F8F5ED] border-[#222D2A] dark:bg-[#EDEAE2] dark:text-[#111715] dark:border-[#EDEAE2]'
                      : 'border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[#53615D] dark:text-[#B5C1BC]'
                  }`}
                >
                  {m === 'all' ? t.common.all : t.academy.models[m]}
                </button>
              ))}
            </div>
            <select
              value={academyFilter}
              onChange={(e) => setAcademyFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#18201E] text-[#222D2A] dark:text-[#EDEAE2]"
            >
              <option value="all">{t.common.all} (8)</option>
              {EDUCATION_ACADEMIES_8.map((ac) => (
                <option key={ac.id} value={ac.id}>
                  {ac.name[locale]}
                </option>
              ))}
            </select>
          </div>

          {/* Course Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCourses.map((course) => {
              const acad = catalog?.academies.find((a) => a.id === course.academyId);
              const isCompared = compareIds.includes(course.id);
              return (
                <article
                  key={course.id}
                  className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] overflow-hidden flex flex-col"
                >
                  <MediaCard src={course.imageUrl} alt={course.title[locale]} title={course.code} aspectClass="aspect-[16/9]" />
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94] flex items-center justify-between gap-2">
                      <span className="truncate">{t.academy.models[course.model]} · {course.deliveryMode}</span>
                      <span className="font-mono shrink-0">{course.level.split(' ')[0]}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-1.5 line-clamp-2">
                      {course.title[locale]}
                    </h3>
                    <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1 line-clamp-2 flex-1">
                      {course.summary[locale]}
                    </p>
                    <div className="mt-3 pt-3 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[11px] text-[#53615D] dark:text-[#B5C1BC] space-y-1">
                      <div>{acad?.name}</div>
                      <div>{credLabel(course.credentialType)}</div>
                      <div className="tabular-nums">
                        {course.durationHours}h · {t.academy.practicalHours}: {course.practicalHoursRequired}h · {course.nextCohortDate}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-[#164B43] dark:text-[#8EAEA0] tabular-nums">
                        {formatVnd(course.tuitionVnd, locale)}
                      </div>
                      <div className="flex items-center gap-2">
                        {!course.regulated && (
                          <button
                            onClick={() => toggleCompare(course.id)}
                            className={`px-2 py-1.5 text-[11px] rounded border cursor-pointer ${
                              isCompared
                                ? 'border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] font-semibold'
                                : 'border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[#53615D] dark:text-[#B5C1BC]'
                            }`}
                          >
                            {t.academy.compare}
                          </button>
                        )}
                        {course.regulated ? (
                          <span className="flex items-center gap-1 text-[11px] text-[#9B6418] dark:text-[#E3BA78] font-medium">
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.common.inactive}</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => setEnrollTarget(course)}
                            className="px-3 py-1.5 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer whitespace-nowrap"
                          >
                            {t.academy.enroll}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Course Comparison Table */}
          {comparedCourses.length > 0 && (
            <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] p-4 overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#164B43] dark:text-[#8EAEA0]">
                  {t.academy.compare} ({comparedCourses.length}/3)
                </h3>
                <button onClick={() => setCompareIds([])} className="text-xs text-[#53615D] hover:underline cursor-pointer">
                  {t.common.reset}
                </button>
              </div>
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#53615D] dark:text-[#8B9A94]">
                    <th className="py-2 pr-4 font-medium">{t.academy.tabs.catalog}</th>
                    <th className="py-2 pr-4 font-medium">{t.academy.tuition}</th>
                    <th className="py-2 pr-4 font-medium">{t.academy.duration}</th>
                    <th className="py-2 pr-4 font-medium">{t.academy.practicalHours}</th>
                    <th className="py-2 font-medium">{t.academy.cohort}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparedCourses.map((c) => (
                    <tr key={c.id} className="border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                      <td className="py-2 pr-4 font-medium">{c.title[locale]}</td>
                      <td className="py-2 pr-4 tabular-nums">{formatVnd(c.tuitionVnd, locale)}</td>
                      <td className="py-2 pr-4 tabular-nums">{c.durationHours}h</td>
                      <td className="py-2 pr-4 tabular-nums">{c.practicalHoursRequired}h</td>
                      <td className="py-2 font-mono">{c.nextCohortDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Academies Directory Strip */}
          <div className="pt-4 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#53615D] dark:text-[#8B9A94] mb-3">
              {t.academy.models.vivora_operated} · {t.academy.models.partner_academy} · {t.academy.models.corporate_internal}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {(catalog?.academies ?? []).map((acad) => (
                <div key={acad.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-lg text-xs">
                  <div className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{acad.name}</div>
                  <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94] mt-0.5">
                    {t.academy.models[acad.model]} · {acad.city} · {acad.branchesCount} br.
                  </div>
                  <div className="mt-2 text-[11px] text-[#164B43] dark:text-[#8EAEA0]">
                    {acad.verificationStatus === 'verified' ? t.common.verified : t.common.pending}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MY LEARNING / LMS TAB */}
      {tab === 'myLearning' && (
        <div className="space-y-6">
          {!user ? (
            <div className="p-8 text-center bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px]">
              <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.auth.signInTitle}</p>
              <button
                onClick={() => setAuthOpen(true)}
                className="mt-3 px-4 py-2 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
              >
                {t.nav.signIn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Enrollments list + Earned Credentials */}
              <div className="space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#53615D] dark:text-[#8B9A94]">
                  {t.academy.tabs.myLearning} ({enrollments.length})
                </h2>
                <div className="space-y-2">
                  {enrollments.map((enr) => {
                    const crs = catalog?.courses.find((c) => c.id === enr.courseId);
                    const active = enr.id === selectedEnrollmentId;
                    return (
                      <button
                        key={enr.id}
                        onClick={() => setSelectedEnrollmentId(enr.id)}
                        className={`w-full text-left p-3 rounded-lg border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#FFFFFF] dark:bg-[#202A27] border-[#164B43] dark:border-[#8EAEA0]'
                            : 'bg-[#FFFFFF] dark:bg-[#18201E] border-[#222D2A]/10 dark:border-[#EDEAE2]/10'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{crs?.title[locale] ?? enr.courseId}</div>
                        <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94] mt-1 tabular-nums">
                          {enr.status} · {t.academy.practicalHours}: {enr.practicalHoursLogged}h
                          {enr.quizScorePct !== null ? ` · Quiz ${enr.quizScorePct}%` : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#53615D] dark:text-[#8B9A94] pt-2">
                  {t.academy.trainingTabs.credentials} ({myCreds.length})
                </h2>
                <div className="space-y-2">
                  {myCreds.map((cred) => (
                    <div key={cred.id} className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#164B43] dark:text-[#8EAEA0]">{cred.credentialCode}</span>
                        <span className={cred.status === 'revoked' ? 'text-[#9B3030] dark:text-[#E38B85]' : 'text-[#1D634E] dark:text-[#79C4A8]'}>
                          {cred.status === 'revoked' ? t.academy.credentialRevoked : t.academy.credentialActive}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#53615D] dark:text-[#B5C1BC] mt-1">{cred.courseTitle[locale]}</div>
                      <button
                        onClick={() => {
                          setVerifyCode(cred.credentialCode);
                          setTab('verify');
                          void handleVerify(cred.credentialCode);
                        }}
                        className="mt-2 text-[11px] underline text-[#164B43] dark:text-[#8EAEA0] cursor-pointer"
                      >
                        {t.academy.tabs.verify}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Active LMS Player + AI Learning Assistant */}
              <div className="lg:col-span-2 space-y-4">
                {activeCourse && activeEnrollment ? (
                  <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 pb-3">
                      <div>
                        <div className="text-[11px] font-mono text-[#53615D] dark:text-[#8B9A94]">{activeCourse.code} · {activeCourse.level}</div>
                        <h3 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">{activeCourse.title[locale]}</h3>
                      </div>
                      <button
                        onClick={() => handleLogPractical(activeEnrollment.id)}
                        className="px-3 py-1.5 text-xs font-medium rounded border border-[#164B43]/30 dark:border-[#8EAEA0]/40 text-[#164B43] dark:text-[#8EAEA0] cursor-pointer"
                      >
                        +2h · {t.academy.logPractical}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
                      <div className="p-2.5 rounded bg-[#EFEBE1]/60 dark:bg-[#202A27]">
                        <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{t.academy.practicalHours}</div>
                        <div className="font-semibold mt-0.5">{activeEnrollment.practicalHoursLogged} / {activeCourse.practicalHoursRequired}h</div>
                      </div>
                      <div className="p-2.5 rounded bg-[#EFEBE1]/60 dark:bg-[#202A27]">
                        <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{t.academy.trainingTabs.attendance}</div>
                        <div className="font-semibold mt-0.5">{activeEnrollment.attendanceCount} / {activeEnrollment.attendanceTotal}</div>
                      </div>
                      <div className="p-2.5 rounded bg-[#EFEBE1]/60 dark:bg-[#202A27]">
                        <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{t.academy.quizScore}</div>
                        <div className="font-semibold mt-0.5">{activeEnrollment.quizScorePct ?? '—'}%</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {activeCourse.modules.map((mod) => (
                        <div key={mod.id} className="space-y-2">
                          <div className="text-xs font-semibold text-[#164B43] dark:text-[#8EAEA0]">{mod.title[locale]}</div>
                          {mod.lessons.map((lsn) => {
                            const done = activeEnrollment.completedLessonIds.includes(lsn.id);
                            return (
                              <div key={lsn.id} className="p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <div className="text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2]">{lsn.title[locale]}</div>
                                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{lsn.type} · {lsn.durationMinutes} min · {lsn.summary[locale]}</div>
                                  </div>
                                  {lsn.type !== 'quiz' && (
                                    <button
                                      onClick={() => handleCompleteLesson(lsn.id)}
                                      disabled={done}
                                      className={`flex items-center gap-1 px-2.5 py-1 text-[11px] rounded whitespace-nowrap cursor-pointer ${
                                        done
                                          ? 'text-[#1D634E] dark:text-[#79C4A8]'
                                          : 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715]'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>{done ? t.academy.lessonComplete : t.academy.markComplete}</span>
                                    </button>
                                  )}
                                </div>

                                {lsn.type === 'quiz' && lsn.quizQuestions && (
                                  <div className="pt-2 border-t border-[#222D2A]/8 dark:border-[#EDEAE2]/8 space-y-3">
                                    {lsn.quizQuestions.map((q) => (
                                      <div key={q.id} className="space-y-1.5 text-xs">
                                        <div className="font-medium">{q.prompt[locale]}</div>
                                        <div className="space-y-1">
                                          {q.options[locale].map((opt, idx) => (
                                            <label key={idx} className="flex items-center gap-2 text-[11px] cursor-pointer">
                                              <input
                                                type="radio"
                                                name={q.id}
                                                checked={quizAnswers[q.id] === idx}
                                                onChange={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                                              />
                                              <span>{opt}</span>
                                            </label>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                    <button
                                      onClick={() => handleSubmitQuiz(lsn.id, lsn.quizQuestions!.map((q) => q.id))}
                                      className="px-3 py-1.5 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                                    >
                                      {t.academy.quizSubmit}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-xs text-[#53615D] bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px]">
                    {t.common.empty}
                  </div>
                )}

                {/* AI Learning Assistant */}
                <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#164B43] dark:text-[#8EAEA0]">
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>{t.academy.assistantTitle}</span>
                    </div>
                    {assistantReply && (
                      <span className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">
                        {assistantReply.mode === 'ai_gemini' ? t.concierge.aiBadge : t.concierge.guidedBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={assistantQ}
                      onChange={(e) => setAssistantQ(e.target.value)}
                      placeholder={t.academy.assistantPlaceholder}
                      className="flex-1 px-3 py-2 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                    />
                    <button
                      onClick={handleAskAssistant}
                      className="px-3.5 py-2 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer whitespace-nowrap"
                    >
                      {t.concierge.send}
                    </button>
                  </div>
                  {assistantReply && (
                    <p className="text-xs text-[#222D2A] dark:text-[#EDEAE2] bg-[#EFEBE1]/60 dark:bg-[#202A27] p-3 rounded leading-relaxed">
                      {assistantReply.reply}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* QR VERIFICATION TAB */}
      {tab === 'verify' && (
        <div className="max-w-3xl space-y-4">
          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.academy.verifyTitle}</h2>
            <div className="flex gap-2">
              <input
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                placeholder={t.academy.verifyPlaceholder}
                className="flex-1 px-3 py-2 text-xs font-mono rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
              />
              <button
                onClick={() => handleVerify()}
                className="px-4 py-2 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
              >
                {t.academy.verifyBtn}
              </button>
            </div>
            <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94] flex flex-wrap gap-3">
              <button onClick={() => { setVerifyCode('VIV-CRED-2026-0001'); void handleVerify('VIV-CRED-2026-0001'); }} className="underline cursor-pointer">VIV-CRED-2026-0001 (Active Demo)</button>
              <button onClick={() => { setVerifyCode('VIV-CRED-2026-0002'); void handleVerify('VIV-CRED-2026-0002'); }} className="underline cursor-pointer">VIV-CRED-2026-0002 (Revoked Demo)</button>
            </div>
          </div>

          {verifyError && (
            <div className="p-4 rounded-lg border border-[#9B3030]/30 text-xs text-[#9B3030] dark:text-[#E38B85]">{verifyError}</div>
          )}

          {verifiedCred && (
            <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] p-5 space-y-4">
              {verifiedCred.isDemoSynthetic && (
                <div className="flex items-start gap-2 p-3 rounded bg-[#EFEBE1] dark:bg-[#202A27] text-xs text-[#9B6418] dark:text-[#E3BA78]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.academy.demoInvalidNotice}</span>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-5">
                <div className="shrink-0 space-y-2">
                  <QrMatrix
                    token={verifiedCred.qrToken}
                    verifyUrl={`https://vivora-asia.vercel.app/?verify=${encodeURIComponent(verifiedCred.credentialCode)}`}
                    size={132}
                  />
                  <button
                    onClick={() => {
                      const url = `https://vivora-asia.vercel.app/?verify=${encodeURIComponent(verifiedCred.credentialCode)}`;
                      navigator.clipboard?.writeText(url).catch(() => undefined);
                      pushToast(t.common.copied, 'success');
                    }}
                    className="w-full inline-flex items-center justify-center gap-1 px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[11px] hover:border-[#164B43] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {t.smp03.copyVerifyLink}
                  </button>
                  <p className="text-[10px] text-[#6F7D79] max-w-[144px] leading-snug">
                    {t.smp03.qrScanHint}
                  </p>
                </div>
                <div className="flex-1 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold">{verifiedCred.credentialCode}</span>
                    <span className={`font-semibold ${verifiedCred.status === 'revoked' ? 'text-[#9B3030] dark:text-[#E38B85]' : 'text-[#1D634E] dark:text-[#79C4A8]'}`}>
                      {verifiedCred.status === 'revoked' ? t.academy.credentialRevoked : t.academy.credentialActive}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[#222D2A] dark:text-[#EDEAE2]">{verifiedCred.courseTitle[locale]}</div>
                  <div className="text-[#53615D] dark:text-[#B5C1BC]">{credLabel(verifiedCred.credentialType)}</div>
                  <div className="pt-2 space-y-1 text-[11px] text-[#53615D] dark:text-[#B5C1BC]">
                    <div>Holder (privacy-preserved): <span className="text-[#222D2A] dark:text-[#EDEAE2] font-medium">{verifiedCred.holderDisplayName}</span></div>
                    <div>Issuer: {verifiedCred.issuerName} · <span className="font-mono">{verifiedCred.issuerAuthorizationRef}</span></div>
                    <div>Issued: {verifiedCred.issueDate}{verifiedCred.expiryDate ? ` · Expires: ${verifiedCred.expiryDate}` : ''}</div>
                    {verifiedCred.practicalHoursLogged !== undefined && (
                      <div>{t.academy.practicalHours}: {verifiedCred.practicalHoursLogged}h</div>
                    )}
                    {verifiedCred.revokedReason && (
                      <div className="text-[#9B3030] dark:text-[#E38B85]">Reason: {verifiedCred.revokedReason}</div>
                    )}
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-1.5">
                {verifiedCred.auditHistory.map((h, i) => (
                  <div key={i} className="text-[11px] text-[#53615D] dark:text-[#8B9A94] flex items-center justify-between gap-2">
                    <span>{h.action.toUpperCase()} · {h.actorName} — {h.note}</span>
                    <span className="font-mono shrink-0">{h.timestamp.slice(0, 10)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SCHOLARSHIPS TAB */}
      {tab === 'scholarships' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(catalog?.scholarships ?? []).map((sch) => (
            <div key={sch.id} className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-[10px] space-y-2">
              <div className="flex items-center gap-2 text-[#164B43] dark:text-[#8EAEA0]">
                <Award className="w-4 h-4" aria-hidden="true" />
                <span className="text-sm font-semibold">{sch.name[locale]}</span>
              </div>
              <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{sch.eligibilityNote[locale]}</div>
              <div className="text-xs font-mono tabular-nums text-[#222D2A] dark:text-[#EDEAE2]">
                -{sch.discountPercent}% (max {formatVnd(sch.maxAmountVnd, locale)})
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enroll Modal */}
      {enrollTarget && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-[10px] max-w-md w-full p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.academy.confirmEnroll}</h3>
            <div className="text-xs space-y-1">
              <div className="font-medium">{enrollTarget.title[locale]}</div>
              <div className="text-[#53615D] dark:text-[#B5C1BC] tabular-nums">
                {t.academy.tuition}: {formatVnd(enrollTarget.tuitionVnd, locale)}
              </div>
              <div className="text-[11px] text-[#9B6418] dark:text-[#E3BA78] pt-1">
                {t.academy.issueBlockedNote}
              </div>
            </div>
            <input
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder={t.academy.promoPlaceholder}
              className="w-full px-3 py-2 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setEnrollTarget(null)} className="px-3 py-1.5 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer">
                {t.common.cancel}
              </button>
              <button
                onClick={handleEnroll}
                disabled={submitting}
                className="px-4 py-1.5 text-xs font-semibold rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
              >
                {t.academy.confirmEnroll}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
