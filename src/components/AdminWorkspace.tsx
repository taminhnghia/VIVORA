import {
  Activity,
  CheckCircle2,
  Database,
  Flag,
  Image as ImageIcon,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate } from '../i18n/index.ts';
import { V7_STRINGS } from '../i18n/v7Strings.ts';
import { IntegrationReadinessPanel } from './IntegrationReadinessPanel.tsx';
import { MediaUniversePanel } from './MediaUniversePanel.tsx';
import { SimulationConfigPanel } from './SimulationConfigPanel.tsx';
import {
  ECOSYSTEM_ADAPTERS_11,
  EDUCATION_ROLES_16,
  MASTER_DATA_DOMAINS_30,
  ROLES_36,
} from '../shared/masterData.ts';
import { ADMIN_NAV_7 } from '../shared/navigation.ts';
import type {
  AuditLog,
  FeatureFlag,
  Organization,
  VerificationRequest,
} from '../shared/types.ts';

interface FeatureControlItem {
  id: string;
  key: string;
  module: string;
  name: Record<string, string>;
  implementationStatus: string;
  commercialEntitlement: string;
  subscriptionRestricted: boolean;
  requiresPermission: string | null;
  allowedModes: string[];
  integrationReady: boolean;
  complianceGated: boolean;
  note: string;
}

interface FeatureEvaluationItem {
  id: string;
  key: string;
  enabled: boolean;
  reason: string;
  implementationStatus: string;
  commercialEntitlement: string;
  complianceGated: boolean;
  integrationReady: boolean;
}

interface FeatureControlPayload {
  appMode: 'build' | 'demo' | 'official';
  envPolicy: {
    label: string;
    overrideCommercialEntitlements: boolean;
    disableSubscriptionWalls: boolean;
    disableUsageQuotas: boolean;
    allowTestPersonaSwitch: boolean;
    allowTestDataGenerator: boolean;
    allowDatasetReset: boolean;
    paymentMode: string;
    outboundNotificationMode: string;
    searchEngineIndexing: boolean;
    requireZeroSampleTransactions: boolean;
  };
  registry: FeatureControlItem[];
  evaluations: FeatureEvaluationItem[];
}

interface AdminPayload {
  appMode: 'build' | 'demo' | 'official';
  demoLoginEnabled: boolean;
  demoResetEnabled: boolean;
  organizations: Organization[];
  verificationRequests: VerificationRequest[];
  featureFlags: FeatureFlag[];
  auditLogs: AuditLog[];
  counts: Record<string, number>;
}

type AdminSection = 'overview' | 'verification' | 'masterData' | 'media' | 'flags' | 'audit' | 'integrations' | 'simulations' | 'environment';

export const AdminWorkspace: React.FC = () => {
  const { locale, t, apiFetch, setActiveWorkspace, resetDemoSession, pushToast, dataRevision, bumpRevision, publicData } = useApp();
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [data, setData] = useState<AdminPayload | null>(null);
  const [featureControl, setFeatureControl] = useState<FeatureControlPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const [res, fcRes] = await Promise.all([
        apiFetch<AdminPayload>('/api/admin/overview'),
        apiFetch<FeatureControlPayload>('/api/admin/features'),
      ]);
      setData(res);
      setFeatureControl(fcRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ADMIN_ACCESS_DENIED');
    }
  }, [apiFetch]);

  useEffect(() => {
    void loadData();
  }, [loadData, dataRevision]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{t.admin.title}</h1>
        <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{error}</p>
        <button
          onClick={() => setActiveWorkspace('demo')}
          className="px-5 py-2.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-sm font-semibold cursor-pointer"
        >
          {t.hero.demoCta}
        </button>
      </div>
    );
  }

  const handleVerify = async (id: string, status: 'verified' | 'rejected') => {
    await apiFetch(`/api/admin/verifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    bumpRevision();
    pushToast(`${id} → ${status}`, 'success');
  };

  const handleToggleFlag = async (flag: FeatureFlag) => {
    await apiFetch(`/api/admin/flags/${flag.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ enabledInDemo: !flag.enabledInDemo }),
    });
    bumpRevision();
  };

  const navItems: { id: AdminSection; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: t.admin.nav.overview, icon: LayoutDashboard },
    { id: 'verification', label: t.admin.nav.verification, icon: ShieldCheck },
    { id: 'masterData', label: t.admin.nav.masterData, icon: Database },
    { id: 'media', label: 'Media Universe', icon: ImageIcon },
    { id: 'flags', label: t.admin.nav.flags, icon: Flag },
    { id: 'audit', label: t.admin.nav.audit, icon: Activity },
    { id: 'integrations', label: V7_STRINGS[locale].integrations.tabLabel, icon: Plug },
    ...(publicData?.appMode !== 'official' ? [{ id: 'simulations' as AdminSection, label: 'Simulations & Config', icon: Zap }] : []),
    { id: 'environment', label: t.admin.nav.environment, icon: Server },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 pb-20 flex flex-col lg:flex-row gap-6">
      <aside className={`${sidebarCollapsed ? 'lg:w-14' : 'lg:w-[216px]'} shrink-0 transition-[width] duration-200`}>
        <div className="mb-3 px-1 flex items-start justify-between gap-2">
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="font-display text-lg font-semibold text-[#164B43] dark:text-[#EDEAE2] truncate">{t.admin.title}</div>
              <p className="text-[11px] text-[#6F7D79] mt-0.5 line-clamp-2">{t.admin.healthPrivacyNote}</p>
            </div>
          )}
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? t.smp03.expandSidebar : t.smp03.collapseSidebar}
            className="hidden lg:inline-flex p-1.5 rounded border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-[#6F7D79] hover:text-[#164B43] dark:hover:text-[#EDEAE2] cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        </div>
        <nav className="flex lg:flex-col gap-2.5 overflow-x-auto pb-2 lg:pb-0">
          {ADMIN_NAV_7.map((group) => (
            <div key={group.id} className="flex lg:flex-col gap-0.5 shrink-0">
              {!sidebarCollapsed && (
                <div className="hidden lg:block px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6F7D79]">
                  {group.label[locale]}
                </div>
              )}
              {group.items.map((item) => {
                const match = navItems.find((n) => n.id === item.tab);
                if (!match) return null;
                const Icon = match.icon;
                const active = section === match.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSection(match.id)}
                    title={sidebarCollapsed ? match.label : undefined}
                    className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold'
                        : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#EFEBE1] dark:hover:bg-[#18201E]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && <span>{match.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
          <button
            onClick={() => setSection('media')}
            title={sidebarCollapsed ? 'Media Universe' : undefined}
            className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              section === 'media'
                ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold'
                : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#EFEBE1] dark:hover:bg-[#18201E]'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>Media Universe</span>}
          </button>
          {publicData?.appMode !== 'official' && (
            <button
              onClick={() => setSection('simulations')}
              title={sidebarCollapsed ? 'Simulations & Config' : undefined}
              className={`flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                section === 'simulations'
                  ? 'bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold'
                  : 'text-[#53615D] dark:text-[#B5C1BC] hover:bg-[#EFEBE1] dark:hover:bg-[#18201E]'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span>Simulations & Config</span>}
            </button>
          )}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 space-y-8">
        {!data ? (
          <div className="py-12 text-sm text-[#6F7D79]">{t.common.loading}</div>
        ) : (
          <>
            {section === 'overview' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(data.counts).map(([k, v]) => (
                  <div key={k} className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl">
                    <div className="text-xs text-[#6F7D79] capitalize">{k}</div>
                    <div className="font-mono text-2xl font-medium tabular-nums mt-1">{v}</div>
                  </div>
                ))}
              </div>
            )}

            {(section === 'overview' || section === 'verification') && (
              <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                  <h2 className="text-base font-semibold">{t.admin.nav.verification}</h2>
                </div>
                <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                  {data.verificationRequests.map((vr) => (
                    <div key={vr.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-mono text-[#6F7D79]">
                          {vr.entityType} · {vr.status} · {formatDate(vr.submittedAt, locale)}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">{vr.entityName}</div>
                        <div className="text-xs text-[#53615D] dark:text-[#B5C1BC]">{vr.documentLabel}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => void handleVerify(vr.id, 'verified')}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] cursor-pointer"
                        >
                          {t.admin.approve}
                        </button>
                        <button
                          onClick={() => void handleVerify(vr.id, 'rejected')}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#9B3030]/30 text-[#9B3030] cursor-pointer"
                        >
                          {t.admin.reject}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'media' && <MediaUniversePanel />}

            {section === 'masterData' && (
              <div className="space-y-8">
                <div>
                  <h2 className="font-display text-2xl font-semibold mb-4">Master Data Domains (MD01–MD30)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs text-[#53615D] dark:text-[#B5C1BC]">
                    {MASTER_DATA_DOMAINS_30.map((md) => (
                      <div key={md} className="py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">{md}</div>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold mb-4">Role Profiles (R01–R36)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
                    {ROLES_36.map((r) => (
                      <div key={r.id} className="py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex justify-between">
                        <span>{r.id} · {r.name[locale]}</span>
                        <span className="text-[#6F7D79]">{r.group}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold mb-4">Education Roles (E01–E16)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
                    {EDUCATION_ROLES_16.map((r) => (
                      <div key={r.id} className="py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex justify-between">
                        <span>{r.id} · {r.name[locale]}</span>
                        <span className="text-[#6F7D79]">{r.requiresVerification ? t.common.verified : 'open'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold mb-4">Ecosystem Adapters (11)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs">
                    {ECOSYSTEM_ADAPTERS_11.map((ad) => (
                      <div key={ad.id} className="py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8 flex justify-between">
                        <span className="font-medium">{ad.name}</span>
                        <span className="text-[#6F7D79]">{ad.scope}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === 'flags' && (
              <div className="space-y-6">
                {featureControl && (
                  <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-semibold">Feature Control Matrix (FC01–FC16)</h2>
                        <p className="text-xs text-[#6F7D79] mt-0.5">
                          {featureControl.envPolicy.label} · overrideCommercialEntitlements={String(featureControl.envPolicy.overrideCommercialEntitlements)}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#F8F5ED] dark:bg-[#111715] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#164B43] dark:text-[#8EAEA0] self-start sm:self-auto">
                        APP_MODE={featureControl.appMode.toUpperCase()}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#6F7D79]">
                          <tr>
                            <th className="text-left px-4 py-2.5 font-medium">Feature</th>
                            <th className="text-left px-4 py-2.5 font-medium">Implementation</th>
                            <th className="text-left px-4 py-2.5 font-medium">Entitlement</th>
                            <th className="text-left px-4 py-2.5 font-medium">Compliance</th>
                            <th className="text-left px-4 py-2.5 font-medium">Integration</th>
                            <th className="text-left px-4 py-2.5 font-medium">Live Evaluation</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                          {featureControl.registry.map((item) => {
                            const ev = featureControl.evaluations.find((e) => e.id === item.id);
                            return (
                              <tr key={item.id} className="align-top">
                                <td className="px-4 py-3 min-w-[220px]">
                                  <div className="font-medium text-[#222D2A] dark:text-[#EDEAE2]">
                                    <span className="font-mono text-[#6F7D79] mr-1.5">{item.id}</span>
                                    {item.name[locale] || item.name.en}
                                  </div>
                                  <div className="text-[11px] text-[#6F7D79] mt-0.5">{item.note}</div>
                                </td>
                                <td className="px-4 py-3 font-mono whitespace-nowrap text-[#53615D] dark:text-[#B5C1BC]">
                                  {item.implementationStatus}
                                </td>
                                <td className="px-4 py-3 font-mono whitespace-nowrap text-[#53615D] dark:text-[#B5C1BC]">
                                  {item.commercialEntitlement}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {item.complianceGated ? (
                                    <span className="text-[#9B3030] font-medium">gated</span>
                                  ) : (
                                    <span className="text-[#6F7D79]">open</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap font-mono">
                                  {item.integrationReady ? (
                                    <span className="text-[#164B43] dark:text-[#8EAEA0]">ready</span>
                                  ) : (
                                    <span className="text-[#8E6528] dark:text-[#D8B784]">pending</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div className={`font-semibold ${ev?.enabled ? 'text-[#164B43] dark:text-[#8EAEA0]' : 'text-[#9B3030]'}`}>
                                    {ev?.enabled ? 'ENABLED' : 'BLOCKED'}
                                  </div>
                                  <div className="font-mono text-[11px] text-[#6F7D79]">{ev?.reason || 'unknown'}</div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10">
                    <h3 className="text-sm font-semibold">Legacy Runtime Feature Flags</h3>
                  </div>
                  <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                    {data.featureFlags.map((flag) => (
                      <div key={flag.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-medium">
                            {flag.id} · {flag.name[locale]}
                          </div>
                          <div className="text-xs text-[#6F7D79]">
                            {flag.description[locale]} · {flag.status}
                            {flag.requiresComplianceGate ? ` · ${t.sections.regulatedLocked}` : ''}
                          </div>
                        </div>
                        <button
                          onClick={() => void handleToggleFlag(flag)}
                          className={`px-3 py-1 text-xs font-medium rounded-md border cursor-pointer whitespace-nowrap ${
                            flag.enabledInDemo
                              ? 'bg-[#164B43] text-[#F8F5ED] border-[#164B43] dark:bg-[#8EAEA0] dark:text-[#111715]'
                              : 'border-[#222D2A]/20 dark:border-[#EDEAE2]/20'
                          }`}
                        >
                          Demo: {flag.enabledInDemo ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {section === 'audit' && (
              <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#6F7D79]">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">Timestamp</th>
                      <th className="text-left px-4 py-3 font-medium">Actor</th>
                      <th className="text-left px-4 py-3 font-medium">Action</th>
                      <th className="text-left px-4 py-3 font-medium">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                    {data.auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-3 font-mono whitespace-nowrap text-[#6F7D79]">{formatDate(log.timestamp, locale)}</td>
                        <td className="px-4 py-3">{log.actorName}</td>
                        <td className="px-4 py-3 font-mono">{log.action}</td>
                        <td className="px-4 py-3 text-[#53615D] dark:text-[#B5C1BC]">{log.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section === 'integrations' && <IntegrationReadinessPanel />}
            {section === 'simulations' && <SimulationConfigPanel />}

            {section === 'environment' && (
              <div className="p-6 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-4 max-w-2xl">
                <div className="flex items-center gap-2 text-[#164B43] dark:text-[#8EAEA0]">
                  <CheckCircle2 className="w-5 h-5" />
                  <h2 className="text-base font-semibold">Mode: {data.appMode.toUpperCase()}</h2>
                </div>
                <p className="text-sm text-[#53615D] dark:text-[#B5C1BC]">{t.admin.envWarning}</p>
                <div className="text-xs space-y-1.5 font-mono text-[#6F7D79]">
                  <div>demoLoginEnabled: {String(data.demoLoginEnabled)}</div>
                  <div>demoResetEnabled: {String(data.demoResetEnabled)}</div>
                  {featureControl && (
                    <>
                      <div>overrideCommercialEntitlements: {String(featureControl.envPolicy.overrideCommercialEntitlements)}</div>
                      <div>disableSubscriptionWalls: {String(featureControl.envPolicy.disableSubscriptionWalls)}</div>
                      <div>disableUsageQuotas: {String(featureControl.envPolicy.disableUsageQuotas)}</div>
                      <div>allowTestDataGenerator: {String(featureControl.envPolicy.allowTestDataGenerator)}</div>
                      <div>paymentMode: {featureControl.envPolicy.paymentMode}</div>
                      <div>outboundNotificationMode: {featureControl.envPolicy.outboundNotificationMode}</div>
                      <div>searchEngineIndexing: {String(featureControl.envPolicy.searchEngineIndexing)}</div>
                      <div>requireZeroSampleTransactions: {String(featureControl.envPolicy.requireZeroSampleTransactions)}</div>
                    </>
                  )}
                </div>
                {data.demoResetEnabled && (
                  <button
                    onClick={() => void resetDemoSession()}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#222D2A]/20 dark:border-[#EDEAE2]/20 cursor-pointer"
                  >
                    {t.admin.demoReset}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
