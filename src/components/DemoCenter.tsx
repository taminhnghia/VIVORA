import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  Eye,
  Play,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatNumber, formatVnd } from '../i18n/index.ts';
import { V72_STRINGS } from '../i18n/v72Strings.ts';

type PresetKey = 'small' | 'presentation_demo' | 'standard' | 'large';

interface DatasetCounts {
  organizations: number;
  branches: number;
  professionals: number;
  customers: number;
  services: number;
  products: number;
  appointments: number;
  orders: number;
  reviews: number;
  courses: number;
  promotions: number;
  suppliers: number;
  partners: number;
  historyMonths: number;
}

interface ReconciliationInfo {
  valid: boolean;
  orphanBranches: number;
  orphanServices: number;
  orphanAppointments: number;
  negativeTotals: number;
  reconciledOrdersRevenueVnd: number;
  reconciledRefundsVnd: number;
  failedScenarios: {
    cancelledAppointments: number;
    refundedOrders: number;
    pendingVerifications: number;
    lowStockProducts: number;
    regulatedLockedServices: number;
  };
}

interface TestDataStatusPayload {
  appMode: 'build' | 'demo' | 'official';
  presets: Record<PresetKey, DatasetCounts>;
  activeDataset: {
    datasetId: string;
    preset: PresetKey;
    seedNumber: number;
    generatedAt: string;
    cities: string[];
    counts: DatasetCounts;
    reconciliation: ReconciliationInfo;
  } | null;
  logs: {
    id: string;
    datasetId: string;
    preset: PresetKey;
    generatedAt: string;
    durationMs: number;
    counts: DatasetCounts;
  }[];
}

interface PaginatedRecords {
  entity: string;
  datasetId?: string;
  page: number;
  limit: number;
  total: number;
  items: Record<string, unknown>[];
}

const PERSONA_GROUPS: { group: string; keys: string[] }[] = [
  { group: 'Consumers, Family & Professionals', keys: ['consumer', 'family_manager', 'professional'] },
  { group: 'Business Operations & Staff', keys: ['business_owner', 'branch_manager', 'receptionist'] },
  { group: 'Academy & Education OS', keys: ['academy_admin', 'instructor', 'student'] },
  { group: 'Supply, Growth & Careers', keys: ['supplier', 'affiliate', 'recruiter'] },
  { group: 'Platform Ops, Support, Finance & Admin', keys: ['platform_ops', 'customer_support', 'finance_admin', 'platform_admin'] },
];

const EXTRA_PERSONA_META: Record<string, { label: string; desc: string; org: string }> = {
  family_manager: {
    label: 'Family Manager',
    desc: 'Delegated bookings, separate family care profiles, and shared appointment reminders.',
    org: 'Household Account (Isolated)',
  },
  receptionist: {
    label: 'Staff / Receptionist',
    desc: 'Front-desk check-in, walk-in booking schedule, and customer arrival notes.',
    org: 'AnVy Quận 1 (Flagship)',
  },
  academy_admin: {
    label: 'Academy Administrator',
    desc: 'Manage 8 VIVORA Academies, training cohorts, faculty schedules, and accreditation.',
    org: 'VIVORA Academy · AnVy',
  },
  instructor: {
    label: 'Instructor',
    desc: 'Teach LMS modules, mark attendance, and evaluate practical assessments.',
    org: 'AnVy Quận 1 (Flagship)',
  },
  student: {
    label: 'Student',
    desc: 'Complete courses, pass 70%+ quizzes, and earn demo-marked QR credentials.',
    org: 'VIVORA Academy Learner',
  },
  recruiter: {
    label: 'Recruiter (Careers / ViecAI)',
    desc: 'Post wellness jobs, filter academy-verified candidates, and coordinate interviews.',
    org: 'AnVy Botanical Sanctuary',
  },
  platform_ops: {
    label: 'Platform Operations',
    desc: 'Monitor ecosystem health, provider verifications, feature governance, and audit logs.',
    org: 'VIVORA Platform Ops',
  },
  customer_support: {
    label: 'Customer Support',
    desc: 'Assist bookings, reschedules, refund inquiries, and customer care desk tickets.',
    org: 'VIVORA Support Desk',
  },
  finance_admin: {
    label: 'Finance Administrator',
    desc: 'Review integer VND settlements, VAT policies, commissions, and refund reconciliations.',
    org: 'VIVORA Finance Control',
  },
};

const GUIDED_SCENARIO_LIST = [
  { id: 'A', role: 'consumer' },
  { id: 'B', role: 'business_owner' },
  { id: 'C', role: 'consumer' },
  { id: 'D', role: 'student' },
  { id: 'E', role: 'marketing' },
  { id: 'F', role: 'platform_admin' },
  { id: 'G', role: 'family_manager' },
  { id: 'H', role: 'supplier' },
  { id: 'I', role: 'consumer' },
  { id: 'J', role: 'branch_manager' },
  { id: 'K', role: 'consumer' },
  { id: 'L', role: 'customer_support' },
];

interface ScenarioStepResult {
  step: number;
  code: string;
  recordId: string | null;
  status: 'COMPLETED' | 'FAILED' | 'BLOCKED';
  beforeState: Record<string, unknown>;
  afterState: Record<string, unknown>;
  auditEventId: string;
  recoveryAction?: string;
}

interface ScenarioRunResult {
  runId: string;
  scenarioId: string;
  status: 'COMPLETED' | 'FAILED' | 'PARTIAL';
  simulated: boolean;
  externalCallMade: boolean;
  completedStepCount: number;
  totalSteps: number;
  createdRecordIds: string[];
  steps: ScenarioStepResult[];
  financialReconciliation: {
    grossVnd: number;
    discountVnd: number;
    netCollectedVnd: number;
    refundedVnd: number;
    commissionVnd: number;
    pointsDelta: number;
  };
  recoveryAction?: string;
}

const ENTITY_OPTIONS = [
  'organizations',
  'branches',
  'professionals',
  'customers',
  'services',
  'products',
  'appointments',
  'orders',
  'reviews',
] as const;

export const DemoCenter: React.FC = () => {
  const {
    locale,
    t,
    enterDemoPersona,
    resetDemoSession,
    user,
    roles,
    publicData,
    apiFetch,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'roles' | 'scenarios' | 'testdata'>('roles');
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [runningScenarioId, setRunningScenarioId] = useState<string | null>(null);
  const [scenarioResults, setScenarioResults] = useState<Record<string, ScenarioRunResult>>({});
  const [paymentOutcome, setPaymentOutcome] = useState<'SUCCESS' | 'FAILED' | 'TIMEOUT'>('SUCCESS');
  const v72 = V72_STRINGS[locale];

  // Test Data Control Center state
  const [status, setStatus] = useState<TestDataStatusPayload | null>(null);
  const [preset, setPreset] = useState<PresetKey>('standard');
  const [seedNumber, setSeedNumber] = useState(20260401);
  const [historyMonths, setHistoryMonths] = useState(12);
  const [cities, setCities] = useState<string[]>(['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng']);
  const [dryRunPreview, setDryRunPreview] = useState<DatasetCounts | null>(null);
  const [generating, setGenerating] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [inspectEntity, setInspectEntity] = useState<string>('organizations');
  const [inspectPage, setInspectPage] = useState(1);
  const [records, setRecords] = useState<PaginatedRecords | null>(null);

  const isAdmin = roles.includes('R29') || roles.includes('R30') || user?.onboardingPersona === 'platform_admin';
  const canUseTestData = Boolean(
    publicData && publicData.appMode !== 'official' && publicData.testDataSeedEnabled && isAdmin
  );

  const loadTestDataStatus = useCallback(async () => {
    if (!canUseTestData) return;
    try {
      const data = await apiFetch<TestDataStatusPayload>('/api/testdata/status');
      setStatus(data);
    } catch {
      // Admin only endpoint
    }
  }, [apiFetch, canUseTestData]);

  const loadRecords = useCallback(async (entity: string, page: number) => {
    if (!canUseTestData) return;
    try {
      const data = await apiFetch<PaginatedRecords>(
        `/api/testdata/records?entity=${encodeURIComponent(entity)}&page=${page}&limit=10`
      );
      setRecords(data);
    } catch {
      setRecords(null);
    }
  }, [apiFetch, canUseTestData]);

  useEffect(() => {
    if (activeTab === 'testdata' && canUseTestData) {
      void loadTestDataStatus();
      void loadRecords(inspectEntity, inspectPage);
    }
  }, [activeTab, canUseTestData, inspectEntity, inspectPage, loadRecords, loadTestDataStatus]);

  if (publicData && !publicData.demoLoginEnabled) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">{t.demo.title}</h1>
        <p className="text-sm text-[#53615D] mt-3">{t.admin.envWarning}</p>
      </div>
    );
  }

  const handleEnter = async (persona: string) => {
    setLoadingKey(persona);
    try {
      await enterDemoPersona(persona);
    } finally {
      setLoadingKey(null);
    }
  };

  const handleResetWorkspace = async () => {
    setResetting(true);
    try {
      await resetDemoSession();
    } finally {
      setResetting(false);
    }
  };

  const handleRunScenario = async (scenarioId: string, stepLimit?: number) => {
    setRunningScenarioId(scenarioId);
    try {
      const res = await apiFetch<ScenarioRunResult>(`/api/experience/scenario/${scenarioId}`, {
        method: 'POST',
        body: JSON.stringify({ paymentScenario: paymentOutcome, stepLimit }),
      });
      setScenarioResults((prev) => ({ ...prev, [scenarioId]: res }));
      pushToast(`${scenarioId} · ${res.status}`, res.status === 'FAILED' ? 'error' : 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setRunningScenarioId(null);
    }
  };

  const toggleCity = (city: string) => {
    setCities((prev) =>
      prev.includes(city)
        ? prev.length > 1
          ? prev.filter((c) => c !== city)
          : prev
        : [...prev, city]
    );
  };

  const handleDryRun = async () => {
    const res = await apiFetch<{ counts: DatasetCounts }>('/api/testdata/generate', {
      method: 'POST',
      body: JSON.stringify({ preset, seedNumber, cities, historyMonths, dryRun: true }),
    });
    setDryRunPreview(res.counts);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await apiFetch('/api/testdata/generate', {
        method: 'POST',
        body: JSON.stringify({ preset, seedNumber, cities, historyMonths, dryRun: false }),
      });
      setDryRunPreview(null);
      setInspectPage(1);
      await loadTestDataStatus();
      await loadRecords(inspectEntity, 1);
      pushToast(`Generated ${preset} dataset`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : t.common.error, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleResetSynthetic = async () => {
    if (!confirmReset) return;
    await apiFetch('/api/testdata/reset', {
      method: 'POST',
      body: JSON.stringify({ confirm: 'RESET_ISOLATED_TEST_DATA' }),
    });
    setConfirmReset(false);
    setRecords(null);
    await loadTestDataStatus();
    pushToast(t.demo.resetSuccess, 'success');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8 space-y-6 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#164B43] dark:text-[#8EAEA0]">
            APP_MODE={(publicData?.appMode ?? 'build').toUpperCase()}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">
            {t.demo.title}
          </h1>
          <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1.5 max-w-[70ch]">
            {t.demo.subtitle} · {t.demo.isolatedNote}
          </p>
          <p className="text-[11px] text-[#9B6418] dark:text-[#E3BA78] mt-1 font-medium">
            {t.academy.demoInvalidNotice}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg">
            <button
              onClick={() => setActiveTab('roles')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                activeTab === 'roles' ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              16 Roles
            </button>
            <button
              onClick={() => setActiveTab('scenarios')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                activeTab === 'scenarios' ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Scenarios A–H
            </button>
            <button
              onClick={() => setActiveTab('testdata')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                activeTab === 'testdata' ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Test Data Engine
            </button>
          </div>
          {user && (
            <button
              onClick={() => void handleResetWorkspace()}
              disabled={resetting}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {resetting ? t.common.loading : t.demo.resetWorkspace}
            </button>
          )}
        </div>
      </div>

      {/* Active Role / Organization / Environment Bar */}
      <div className="px-4 py-3 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span>
            <span className="text-[#6F7D79] mr-1.5">Environment:</span>
            <span className="font-mono font-semibold text-[#164B43] dark:text-[#8EAEA0]">
              {(publicData?.appMode ?? 'build').toUpperCase()} (/experience)
            </span>
          </span>
          <span>
            <span className="text-[#6F7D79] mr-1.5">Active Role:</span>
            <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {user ? `${user.fullName} (${user.onboardingPersona})` : 'Guest (Pick any role below)'}
            </span>
          </span>
          {user && (
            <span>
              <span className="text-[#6F7D79] mr-1.5">Org / Roles:</span>
              <span className="font-mono text-[#53615D] dark:text-[#B5C1BC]">
                {roles.length > 0 ? roles.join(', ') : 'R02'}
              </span>
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#9B6418] dark:text-[#E3BA78]">
          SERVER-ISSUED DEMO SESSION · ISOLATED
        </span>
      </div>

      {/* Role Experience Center (16 Roles) */}
      {activeTab === 'roles' && (
        <div className="space-y-6">
          {PERSONA_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-2.5">
              <h2 className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#6F7D79]">
                {grp.group}
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {grp.keys.map((key) => {
                  const baseInfo = t.demo.personas[key];
                  const fallback = EXTRA_PERSONA_META[key];
                  const label = fallback?.label || baseInfo?.label || key;
                  const desc = baseInfo?.desc || fallback?.desc || '';
                  if (!label) return null;
                  const isActive = user?.onboardingPersona === key || (key === 'consumer' && user?.onboardingPersona === 'customer');
                  return (
                    <div
                      key={key}
                      className={`p-5 bg-[#FFFFFF] dark:bg-[#18201E] rounded-xl flex flex-col justify-between gap-4 border ${
                        isActive ? 'border-[#164B43] dark:border-[#8EAEA0]' : 'border-[#222D2A]/10 dark:border-[#EDEAE2]/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{label}</h3>
                          {isActive && (
                            <span className="font-mono text-[10px] font-semibold text-[#164B43] dark:text-[#8EAEA0]">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-1.5 leading-relaxed">{desc}</p>
                        {fallback?.org && (
                          <div className="text-[11px] font-mono text-[#6F7D79] mt-2">{fallback.org}</div>
                        )}
                      </div>
                      <button
                        onClick={() => void handleEnter(key)}
                        disabled={loadingKey === key}
                        className="w-full py-2 px-3 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <span>{loadingKey === key ? t.common.loading : t.demo.enterAs}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Real 12-Scenario Business Workflow Engine (A–L) */}
      {activeTab === 'scenarios' && (
        <div className="space-y-4">
          <div className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#53615D] dark:text-[#B5C1BC]">{v72.experience.tempSandboxNote}</span>
            <label className="inline-flex items-center gap-2">
              <span className="text-[#6F7D79]">{v72.experience.paymentOutcomeLabel}:</span>
              <select
                value={paymentOutcome}
                onChange={(e) => setPaymentOutcome(e.target.value as 'SUCCESS' | 'FAILED' | 'TIMEOUT')}
                className="px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#111715] font-mono text-xs"
              >
                <option value="SUCCESS">{v72.scenarioStatus.SUCCESS}</option>
                <option value="FAILED">{v72.scenarioStatus.FAILED}</option>
                <option value="TIMEOUT">{v72.scenarioStatus.TIMEOUT}</option>
              </select>
            </label>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {GUIDED_SCENARIO_LIST.map((sc) => {
              const info = v72.scenarios[sc.id];
              const res = scenarioResults[sc.id];
              const nextStep = res && res.completedStepCount < res.totalSteps ? res.completedStepCount + 1 : 1;
              return (
                <div
                  key={sc.id}
                  className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[11px] font-semibold text-[#164B43] dark:text-[#8EAEA0]">
                        {sc.id} · {sc.role}
                      </div>
                      <h3 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">{info?.title || sc.id}</h3>
                    </div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F8F5ED] dark:bg-[#202A27] text-[#9B6418] dark:text-[#E3BA78] shrink-0">
                      {res ? res.status : 'LIVE SANDBOX'}
                    </span>
                  </div>
                  <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] leading-relaxed">{info?.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => void handleRunScenario(sc.id)}
                      disabled={runningScenarioId === sc.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Play className="w-3 h-3" />
                      {runningScenarioId === sc.id ? t.common.loading : v72.experience.runFull}
                    </button>
                    <button
                      onClick={() => void handleRunScenario(sc.id, nextStep)}
                      disabled={runningScenarioId === sc.id}
                      className="px-2.5 py-1.5 rounded-lg border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-xs font-medium cursor-pointer disabled:opacity-50"
                    >
                      {v72.experience.runNextStep} ({nextStep})
                    </button>
                    <button
                      onClick={() => void handleEnter(sc.role)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs font-medium cursor-pointer"
                    >
                      {v72.experience.enterRole}
                    </button>
                  </div>
                  {res && (
                    <div className="p-3 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] space-y-1.5 text-[11px]">
                      {res.steps.map((st) => (
                        <div key={st.step} className="space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[#222D2A] dark:text-[#EDEAE2]">{st.step}. {st.code}</span>
                            <span className={`font-mono font-semibold shrink-0 ${st.status === 'COMPLETED' ? 'text-[#1D634E] dark:text-[#79C4A8]' : 'text-[#9B3030]'}`}>
                              {st.status === 'COMPLETED' ? v72.experience.statusOk : v72.experience.statusFailed}
                            </span>
                          </div>
                          <div className="font-mono text-[10px] text-[#6F7D79] break-all">
                            ID: {st.recordId || '—'} · Audit: {st.auditEventId}
                          </div>
                        </div>
                      ))}
                      {res.recoveryAction && (
                        <div className="pt-1 text-[#9B3030] font-medium">
                          {v72.experience.recoveryLabel}: {res.recoveryAction}
                        </div>
                      )}
                      <div className="pt-1.5 border-t border-[#222D2A]/10 font-mono text-[10px] text-[#6F7D79]">
                        {v72.experience.reconciliation}: Net {formatVnd(res.financialReconciliation.netCollectedVnd, locale)} · Refund {formatVnd(res.financialReconciliation.refundedVnd, locale)} · Comm {formatVnd(res.financialReconciliation.commissionVnd, locale)} · VP {res.financialReconciliation.pointsDelta >= 0 ? `+${res.financialReconciliation.pointsDelta}` : res.financialReconciliation.pointsDelta}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Test Data Control Center (Build Admin Only) */}
      {activeTab === 'testdata' && (
        <div className="space-y-5">
          {!canUseTestData ? (
            <div className="p-8 rounded-xl border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 bg-[#FFFFFF] dark:bg-[#18201E] text-center space-y-3">
              <ShieldAlert className="w-6 h-6 mx-auto text-[#9B6418]" />
              <p className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                Authorized Build Administrator Required
              </p>
              <p className="text-xs text-[#6F7D79] max-w-md mx-auto">
                Enter as Platform Administrator in the Role Experience tab to run dry-run previews, generate Small/Standard/Large synthetic datasets, validate reconciliation, and inspect paginated records.
              </p>
              <button
                onClick={() => void handleEnter('platform_admin')}
                className="px-4 py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] text-xs font-semibold cursor-pointer"
              >
                Enter as Platform Admin (Build)
              </button>
            </div>
          ) : (
            <>
              <div className="grid lg:grid-cols-12 gap-5">
                {/* Generator Form */}
                <div className="lg:col-span-5 p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-4">
                  <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                    Deterministic Synthetic Data Generator
                  </h2>

                  <div className="grid grid-cols-2 gap-2">
                    {(['small', 'presentation_demo', 'standard', 'large'] as PresetKey[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPreset(p)}
                        className={`py-2 text-xs font-semibold rounded-md border uppercase cursor-pointer ${
                          preset === p
                            ? 'bg-[#164B43] text-[#F8F5ED] border-[#164B43]'
                            : 'border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-[#53615D] dark:text-[#B5C1BC]'
                        }`}
                      >
                        {p.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await apiFetch<{ job: { batchId: string; status: string } }>('/api/testdata/ultra-batch', {
                        method: 'POST',
                        body: JSON.stringify({ seedNumber }),
                      });
                      pushToast(`Ultra batch queued: ${res.job.batchId} (${res.job.status})`, 'success');
                    }}
                    className="w-full py-1.5 text-[11px] font-medium rounded-md border border-dashed border-[#164B43]/40 text-[#164B43] dark:text-[#8EAEA0] cursor-pointer"
                  >
                    Queue Async Ultra Batch Plan (1,000 orgs · 500k bookings · 1M loyalty txns)
                  </button>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className="space-y-1">
                      <span className="text-[#6F7D79]">Seed Number</span>
                      <input
                        type="number"
                        value={seedNumber}
                        onChange={(e) => setSeedNumber(Number(e.target.value) || 20260401)}
                        className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[#6F7D79]">History Months</span>
                      <input
                        type="number"
                        min={1}
                        max={36}
                        value={historyMonths}
                        onChange={(e) => setHistoryMonths(Number(e.target.value) || 12)}
                        className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs text-[#6F7D79]">Geographic Coverage</span>
                    <div className="flex flex-wrap gap-2">
                      {['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'].map((c) => (
                        <button
                          key={c}
                          onClick={() => toggleCity(c)}
                          className={`px-2.5 py-1 text-xs rounded border cursor-pointer ${
                            cities.includes(c)
                              ? 'border-[#164B43] text-[#164B43] dark:border-[#8EAEA0] dark:text-[#8EAEA0] font-medium'
                              : 'border-[#222D2A]/12 text-[#6F7D79]'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => void handleDryRun()}
                      className="flex-1 py-2 px-3 rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Dry-Run Preview
                    </button>
                    <button
                      onClick={() => void handleGenerate()}
                      disabled={generating}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#164B43] text-[#F8F5ED] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {generating ? t.common.loading : 'Generate Dataset'}
                    </button>
                  </div>

                  {dryRunPreview && (
                    <div className="p-3 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] text-[11px] space-y-1 font-mono tabular-nums">
                      <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">Dry-Run Preview ({preset})</div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                        <span>Orgs: {formatNumber(dryRunPreview.organizations, locale)}</span>
                        <span>Branches: {formatNumber(dryRunPreview.branches, locale)}</span>
                        <span>Pros: {formatNumber(dryRunPreview.professionals, locale)}</span>
                        <span>Customers: {formatNumber(dryRunPreview.customers, locale)}</span>
                        <span>Services: {formatNumber(dryRunPreview.services, locale)}</span>
                        <span>Products: {formatNumber(dryRunPreview.products, locale)}</span>
                        <span>Bookings: {formatNumber(dryRunPreview.appointments, locale)}</span>
                        <span>Orders: {formatNumber(dryRunPreview.orders, locale)}</span>
                        <span>Reviews: {formatNumber(dryRunPreview.reviews, locale)}</span>
                        <span>Courses: {formatNumber(dryRunPreview.courses, locale)}</span>
                      </div>
                    </div>
                  )}

                  {/* Confirmed Destructive Reset */}
                  <div className="pt-3 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-2">
                    <label className="flex items-center gap-2 text-[11px] text-[#6F7D79] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={confirmReset}
                        onChange={(e) => setConfirmReset(e.target.checked)}
                      />
                      Confirm reset of isolated {publicData?.appMode?.toUpperCase()} synthetic dataset only
                    </label>
                    <button
                      onClick={() => void handleResetSynthetic()}
                      disabled={!confirmReset}
                      className="px-3 py-1.5 rounded border border-[#9B3030]/40 text-[#9B3030] dark:text-[#E38B85] text-xs font-medium cursor-pointer disabled:opacity-40"
                    >
                      Clear Active Generated Dataset
                    </button>
                  </div>
                </div>

                {/* Status, Reconciliation & Scenario Coverage */}
                <div className="lg:col-span-7 p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                      Active Dataset & Integrity Reconciliation
                    </h2>
                    {status?.activeDataset?.reconciliation.valid && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D634E] dark:text-[#79C4A8]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Reconciled (0 orphans)
                      </span>
                    )}
                  </div>

                  {!status?.activeDataset ? (
                    <p className="text-xs text-[#6F7D79] py-8 text-center">
                      No synthetic batch generated yet. Choose Small, Standard, or Large and click Generate Dataset.
                    </p>
                  ) : (
                    <>
                      <div className="text-[11px] font-mono text-[#6F7D79]">
                        {status.activeDataset.datasetId} · {status.activeDataset.cities.join(', ')}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs tabular-nums">
                        {Object.entries(status.activeDataset.counts).slice(0, 8).map(([k, v]) => (
                          <div key={k} className="p-2.5 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27]">
                            <div className="text-[10px] uppercase text-[#6F7D79]">{k}</div>
                            <div className="font-mono font-semibold text-sm mt-0.5">{formatNumber(v, locale)}</div>
                          </div>
                        ))}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-1 font-mono tabular-nums">
                          <div className="text-[10px] uppercase text-[#6F7D79] font-sans font-semibold">Reconciled Financials</div>
                          <div>Orders Revenue: {formatVnd(status.activeDataset.reconciliation.reconciledOrdersRevenueVnd, locale)}</div>
                          <div>Refunds Total: {formatVnd(status.activeDataset.reconciliation.reconciledRefundsVnd, locale)}</div>
                          <div>Negative Totals: {status.activeDataset.reconciliation.negativeTotals}</div>
                        </div>
                        <div className="p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-1 font-mono tabular-nums">
                          <div className="text-[10px] uppercase text-[#6F7D79] font-sans font-semibold">Failure Scenarios Included</div>
                          <div>Cancelled/No-Show: {status.activeDataset.reconciliation.failedScenarios.cancelledAppointments}</div>
                          <div>Refunded Orders: {status.activeDataset.reconciliation.failedScenarios.refundedOrders}</div>
                          <div>Low/Zero Stock: {status.activeDataset.reconciliation.failedScenarios.lowStockProducts}</div>
                          <div>Regulated Locked: {status.activeDataset.reconciliation.failedScenarios.regulatedLockedServices}</div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Paginated Inspector (never loads full dataset into browser) */}
              {status?.activeDataset && (
                <div className="p-5 rounded-xl bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={inspectEntity}
                        onChange={(e) => {
                          setInspectEntity(e.target.value);
                          setInspectPage(1);
                        }}
                        className="px-2.5 py-1.5 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#18201E]"
                      >
                        {ENTITY_OPTIONS.map((ent) => (
                          <option key={ent} value={ent}>{ent}</option>
                        ))}
                      </select>
                      <span className="text-xs text-[#6F7D79] font-mono tabular-nums">
                        {records ? `Total: ${formatNumber(records.total, locale)} · Page ${records.page}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setInspectPage((p) => Math.max(1, p - 1))}
                        disabled={inspectPage <= 1}
                        className="px-2.5 py-1 text-xs rounded border border-[#222D2A]/15 disabled:opacity-40 cursor-pointer"
                      >
                        {t.common.back}
                      </button>
                      <button
                        onClick={() => setInspectPage((p) => p + 1)}
                        disabled={!records || inspectPage * records.limit >= records.total}
                        className="px-2.5 py-1 text-xs rounded border border-[#222D2A]/15 disabled:opacity-40 cursor-pointer"
                      >
                        {t.common.next}
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[11px] font-mono">
                      <thead className="border-b border-[#222D2A]/10 text-[#6F7D79]">
                        <tr>
                          <th className="text-left py-2 pr-4">ID</th>
                          <th className="text-left py-2 pr-4">Label / Name</th>
                          <th className="text-left py-2 pr-4">Status / Meta</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                        {(records?.items ?? []).map((row, idx) => (
                          <tr key={String(row.id || idx)}>
                            <td className="py-2 pr-4 text-[#6F7D79]">{String(row.id ?? '')}</td>
                            <td className="py-2 pr-4 font-sans text-[#222D2A] dark:text-[#EDEAE2]">
                              {String(
                                row.name && typeof row.name === 'object'
                                  ? (row.name as Record<string, string>)[locale]
                                  : row.name || row.fullName || row.customerName || row.comment || row.sku || ''
                              )}
                            </td>
                            <td className="py-2 pr-4 text-[#53615D] dark:text-[#B5C1BC]">
                              {String(row.status || row.verificationStatus || row.city || row.category || '')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
