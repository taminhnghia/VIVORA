import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckSquare,
  Download,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldAlert,
  Wallet,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext.tsx';
import { formatVnd } from '../i18n/index.ts';
import { TRAINING_NAV_5 } from '../shared/navigation.ts';
import type {
  AttendanceRecord,
  CareerListing,
  Course,
  CourseEnrollment,
  CredentialRecord,
  EducationFinanceEntry,
  EducationOrganization,
  PracticalAssessment,
} from '../shared/types.ts';

interface TrainingOverview {
  academies: EducationOrganization[];
  courses: Course[];
  enrollments: CourseEnrollment[];
  attendance: AttendanceRecord[];
  assessments: PracticalAssessment[];
  credentials: CredentialRecord[];
  careerListings: CareerListing[];
  financeEntries: EducationFinanceEntry[];
  financeSummary: {
    grossTuitionVnd: number;
    refundsVnd: number;
    scholarshipsVnd: number;
    instructorPayoutsVnd: number;
    pendingInstallmentsVnd: number;
    netRevenueVnd: number;
  };
}

export const TrainingOsWorkspace: React.FC = () => {
  const { locale, t, apiFetch, pushToast, dataRevision } = useApp();
  const [tab, setTab] = useState<'overview' | 'courses' | 'attendance' | 'assessments' | 'credentials' | 'finance' | 'careers'>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [data, setData] = useState<TrainingOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Forms
  const [rubricScore, setRubricScore] = useState(88);
  const [feedback, setFeedback] = useState('Strong hygiene protocol and client communication.');
  const [jobTitle, setJobTitle] = useState('');
  const [jobType, setJobType] = useState<'internship' | 'part_time' | 'full_time'>('internship');

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<TrainingOverview>('/api/training/overview');
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'TRAINING_ACCESS_DENIED');
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load, dataRevision]);

  const markAttendance = async (enrollmentId: string, status: 'present' | 'absent') => {
    try {
      await apiFetch('/api/training/attendance', {
        method: 'POST',
        body: JSON.stringify({ enrollmentId, status }),
      });
      pushToast(`${t.academy.markPresent}: ${status}`, 'success');
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const submitAssessment = async (enrollmentId: string) => {
    try {
      await apiFetch('/api/training/assessments', {
        method: 'POST',
        body: JSON.stringify({ enrollmentId, rubricScore, feedback }),
      });
      pushToast(t.academy.recordAssessment, 'success');
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const issueCredential = async (enrollmentId: string) => {
    try {
      const res = await apiFetch<{ credential: CredentialRecord }>('/api/training/credentials/issue', {
        method: 'POST',
        body: JSON.stringify({ enrollmentId }),
      });
      pushToast(`${t.academy.issueCredential}: ${res.credential.credentialCode}`, 'success');
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const revokeCredential = async (id: string) => {
    try {
      await apiFetch(`/api/training/credentials/${id}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Revoked via Training OS audit control.' }),
      });
      pushToast(t.academy.revokeCredential, 'success');
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const publishJob = async () => {
    if (!jobTitle.trim()) return;
    try {
      await apiFetch('/api/training/jobs', {
        method: 'POST',
        body: JSON.stringify({ title: jobTitle, type: jobType }),
      });
      setJobTitle('');
      pushToast(t.academy.publishJob, 'success');
      await load();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    }
  };

  const exportFinanceCsv = () => {
    if (!data) return;
    const rows = [
      ['ID', 'Academy', 'Type', 'AmountVND', 'Date', 'Reference', 'Note'],
      ...data.financeEntries.map((f) => [f.id, f.academyId, f.type, String(f.amountVnd), f.date, f.referenceId, `"${f.note.replace(/"/g, '""')}"`]),
    ];
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vivora-education-finance.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-2">
        <ShieldAlert className="w-7 h-7 mx-auto text-[#9B3030]" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  const navItems: { id: typeof tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: t.academy.trainingTabs.overview, icon: LayoutDashboard },
    { id: 'courses', label: t.academy.trainingTabs.courses, icon: BookOpen },
    { id: 'attendance', label: t.academy.trainingTabs.attendance, icon: CheckSquare },
    { id: 'assessments', label: t.academy.trainingTabs.assessments, icon: BarChart3 },
    { id: 'credentials', label: t.academy.trainingTabs.credentials, icon: Award },
    { id: 'finance', label: t.academy.trainingTabs.finance, icon: Wallet },
    { id: 'careers', label: t.academy.trainingTabs.careers, icon: Briefcase },
  ];

  const chartData = data
    ? [
        { name: 'Tuition', amount: data.financeSummary.grossTuitionVnd },
        { name: 'Scholarships', amount: data.financeSummary.scholarshipsVnd },
        { name: 'Payouts', amount: data.financeSummary.instructorPayoutsVnd },
        { name: 'Receivable', amount: data.financeSummary.pendingInstallmentsVnd },
      ]
    : [];

  return (
    <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row min-h-[calc(100vh-140px)]">
      {/* Compact Collapsible 5-Group SMP 03 Sidebar */}
      <aside className={`w-full ${sidebarCollapsed ? 'md:w-14' : 'md:w-[212px]'} shrink-0 border-b md:border-b-0 md:border-r border-[#222D2A]/12 dark:border-[#EDEAE2]/12 bg-[#EFEBE1]/50 dark:bg-[#18201E] p-3 transition-[width] duration-200`}>
        <div className="flex items-center justify-between gap-2 px-1 pb-2.5">
          {!sidebarCollapsed && (
            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#164B43] dark:text-[#8EAEA0] truncate">
              {t.academy.trainingTitle}
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? t.smp03.expandSidebar : t.smp03.collapseSidebar}
            className="hidden md:inline-flex p-1 rounded border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-[#6F7D79] hover:text-[#164B43] dark:hover:text-[#EDEAE2] cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        </div>
        <nav className="flex md:flex-col gap-3 overflow-x-auto">
          {TRAINING_NAV_5.map((group) => (
            <div key={group.id} className="flex md:flex-col gap-1 shrink-0">
              {!sidebarCollapsed && (
                <div className="hidden md:block px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6F7D79]">
                  {group.label[locale]}
                </div>
              )}
              {group.items.map((item) => {
                const match = navItems.find((n) => n.id === item.tab);
                if (!match) return null;
                const Icon = match.icon;
                const active = tab === match.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(match.id)}
                    title={sidebarCollapsed ? match.label : undefined}
                    className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold'
                        : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#FFFFFF] dark:hover:bg-[#202A27]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && <span>{match.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-6 space-y-5 overflow-x-hidden">
        {!data ? (
          <div className="text-xs text-[#53615D]">{t.common.loading}</div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg">
                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{t.academy.trainingTabs.courses}</div>
                    <div className="text-xl font-semibold tabular-nums mt-1">{data.courses.length}</div>
                  </div>
                  <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg">
                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">Enrollments</div>
                    <div className="text-xl font-semibold tabular-nums mt-1">{data.enrollments.length}</div>
                  </div>
                  <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg">
                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">{t.academy.trainingTabs.credentials}</div>
                    <div className="text-xl font-semibold tabular-nums mt-1">{data.credentials.length}</div>
                  </div>
                  <div className="p-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg">
                    <div className="text-[11px] text-[#53615D] dark:text-[#8B9A94]">Net Tuition</div>
                    <div className="text-xl font-semibold tabular-nums mt-1 text-[#164B43] dark:text-[#8EAEA0]">
                      {formatVnd(data.financeSummary.netRevenueVnd, locale)}
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded bg-[#EFEBE1] dark:bg-[#202A27] text-xs text-[#222D2A] dark:text-[#EDEAE2]">
                  {t.academy.issueBlockedNote}
                </div>
              </div>
            )}

            {tab === 'courses' && (
              <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#53615D] dark:text-[#8B9A94]">
                    <tr>
                      <th className="p-3">Code</th>
                      <th className="p-3">{t.academy.trainingTabs.courses}</th>
                      <th className="p-3">{t.academy.tuition}</th>
                      <th className="p-3">{t.common.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.courses.map((c) => (
                      <tr key={c.id} className="border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                        <td className="p-3 font-mono">{c.code}</td>
                        <td className="p-3 font-medium">{c.title[locale]}</td>
                        <td className="p-3 tabular-nums">{formatVnd(c.tuitionVnd, locale)}</td>
                        <td className="p-3">{c.regulated ? t.common.inactive : t.common.active}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'attendance' && (
              <div className="space-y-3">
                {data.enrollments.map((enr) => (
                  <div key={enr.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold">{enr.studentName}</span>
                      <span className="text-[#53615D] dark:text-[#8B9A94] ml-2 font-mono">{enr.courseId} · {enr.attendanceCount}/{enr.attendanceTotal}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => markAttendance(enr.id, 'present')} className="px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer">{t.academy.markPresent}</button>
                      <button onClick={() => markAttendance(enr.id, 'absent')} className="px-2.5 py-1 rounded border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer">Absent</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'assessments' && (
              <div className="space-y-4">
                <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-2">
                    <span>Rubric (0–100)</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={rubricScore}
                      onChange={(e) => setRubricScore(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent tabular-nums"
                    />
                  </label>
                  <input
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="flex-1 min-w-[200px] px-2.5 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                </div>
                {data.enrollments.map((enr) => (
                  <div key={enr.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold">{enr.studentName}</span>
                      <span className="text-[#53615D] ml-2 font-mono">{enr.courseId} · practical={enr.practicalPassed ? 'PASS' : 'PENDING'}</span>
                    </div>
                    <button onClick={() => submitAssessment(enr.id)} className="px-3 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer">
                      {t.academy.recordAssessment}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'credentials' && (
              <div className="space-y-4">
                <div className="text-xs text-[#9B6418] dark:text-[#E3BA78] bg-[#EFEBE1] dark:bg-[#202A27] p-3 rounded">
                  {t.academy.issueBlockedNote}
                </div>
                <div className="space-y-2">
                  {data.enrollments.map((enr) => (
                    <div key={enr.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="tabular-nums">
                        <span className="font-semibold">{enr.studentName}</span> · {enr.courseId} · {enr.practicalHoursLogged}h · quiz={enr.quizScorePct ?? '—'}%
                      </div>
                      <button onClick={() => issueCredential(enr.id)} className="px-3 py-1 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer">
                        {t.academy.issueCredential}
                      </button>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 pt-2">
                  {data.credentials.map((cred) => (
                    <div key={cred.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono font-semibold">{cred.credentialCode}</span> · {cred.holderName} · {cred.status}
                      </div>
                      {cred.status === 'active' && (
                        <button onClick={() => revokeCredential(cred.id)} className="px-2.5 py-1 rounded border border-[#9B3030]/40 text-[#9B3030] dark:text-[#E38B85] cursor-pointer">
                          {t.academy.revokeCredential}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'finance' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#53615D]">Integer VND Education Ledger</div>
                  <button onClick={exportFinanceCsv} className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer">
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.academy.exportCsv}</span>
                  </button>
                </div>
                <div className="h-56 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(142,174,160,0.2)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#164B43" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#53615D]">
                      <tr>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5">Type</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.financeEntries.map((f) => (
                        <tr key={f.id} className="border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                          <td className="p-2.5 font-mono">{f.date}</td>
                          <td className="p-2.5">{f.type}</td>
                          <td className="p-2.5 tabular-nums font-medium">{formatVnd(f.amountVnd, locale)}</td>
                          <td className="p-2.5 text-[#53615D]">{f.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'careers' && (
              <div className="space-y-4">
                <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg flex flex-wrap gap-2 text-xs">
                  <input
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Role title (e.g. Junior Wellness Coordinator)"
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent"
                  />
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as 'internship' | 'part_time' | 'full_time')}
                    className="px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#18201E]"
                  >
                    <option value="internship">Internship</option>
                    <option value="part_time">Part-time</option>
                    <option value="full_time">Full-time</option>
                  </select>
                  <button onClick={publishJob} className="px-3.5 py-1.5 rounded bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer">
                    {t.academy.publishJob}
                  </button>
                </div>
                <div className="space-y-2">
                  {data.careerListings.map((j) => (
                    <div key={j.id} className="p-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 rounded-lg text-xs flex justify-between">
                      <span className="font-medium">{j.title[locale]}</span>
                      <span className="text-[#53615D]">{j.type} · {j.city}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
