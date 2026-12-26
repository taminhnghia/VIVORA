import {
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Inbox,
  History,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate, formatVnd } from '../i18n/index.ts';
import { V72_STRINGS } from '../i18n/v72Strings.ts';

interface SimulationAdapterItem {
  id: string;
  name: string;
  category: string;
  supportedScenarios: string[];
  defaultScenario: string;
  activeScenario: string;
  note: string;
}

interface SimulationLogItem {
  id: string;
  adapterId: string;
  adapterName: string;
  scenario: string;
  simulated: boolean;
  externalCallMade: boolean;
  deduplicated?: boolean;
  latencyMs: number;
  message: string;
  timestamp: string;
}

interface OutboxItem {
  id: string;
  channel: string;
  recipient: string;
  subject: string;
  body: string;
  status: string;
  createdAt: string;
}

interface SimulationStatePayload {
  appMode: 'build' | 'demo' | 'official';
  scopeKey: string;
  simulatedOnly: boolean;
  externalCallsBlocked: boolean;
  adapters: SimulationAdapterItem[];
  recentLogs: SimulationLogItem[];
  outboxCount: number;
  outbox: OutboxItem[];
}

interface ConfigDomainItem {
  key: string;
  label: string;
  group: string;
  affectsDownstream: boolean;
  requiredPermission: string;
  description: string;
  defaultSettings: Record<string, string | number | boolean>;
}

interface ConfigRevisionItem {
  revisionId: string;
  version: number;
  publishedAt: string;
  effectiveDate: string;
  actorId: string;
  note: string;
}

interface RuntimeConfigPayload {
  appMode: 'build' | 'demo' | 'official';
  scopeKey: string;
  domainCount: number;
  activeVersion: number;
  hasUnpublishedChanges: boolean;
  domains: ConfigDomainItem[];
  domainSettings: Record<string, Record<string, string | number | boolean>>;
  revisions: ConfigRevisionItem[];
  values: {
    cancellationPolicy: {
      fullRefundHours: number;
      partialRefundHours: number;
      partialRefundPercent: number;
      noShowRefundPercent: number;
    };
    bookingPolicy: {
      defaultPrepMinutes: number;
      defaultBufferMinutes: number;
      maxGuestsPerBooking: number;
      maxRecurringWeeks: number;
      allowWaitlist: boolean;
    };
    commissionPolicy: {
      defaultPlatformPercent: number;
      staffServicePercent: number;
      affiliatePercent: number;
    };
    taxPolicy: {
      vatPercent: number;
      pricesIncludeVat: boolean;
      configurableDisclaimer: boolean;
    };
    loyaltyPolicy: {
      vndPerPoint: number;
      expiryMonths: number;
      allowStackWithVoucher: boolean;
    };
  };
  draft: RuntimeConfigPayload['values'];
}

interface PolicyPreviewResult {
  scopeKey: string;
  branchId: string | null;
  refund: {
    refundVnd: number;
    refundPercent: number;
    policyTier: string;
  };
}

export const SimulationConfigPanel: React.FC = () => {
  const { locale, apiFetch, pushToast, publicData } = useApp();
  const s = V72_STRINGS[locale].config;
  const adapterTexts = V72_STRINGS[locale].adapters;
  const scenarioLabels = V72_STRINGS[locale].scenarioStatus;
  const domainLabels = V72_STRINGS[locale].domains;

  const [simState, setSimState] = useState<SimulationStatePayload | null>(null);
  const [configState, setConfigState] = useState<RuntimeConfigPayload | null>(null);
  const [subTab, setSubTab] = useState<'adapters' | 'outbox' | 'domains' | 'revisions'>('adapters');
  const [runningId, setRunningId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [effectiveDate, setEffectiveDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [expandedDomain, setExpandedDomain] = useState<string | null>('cancellation_policies');

  const [cancelDraft, setCancelDraft] = useState({
    fullRefundHours: 24,
    partialRefundHours: 4,
    partialRefundPercent: 50,
    noShowRefundPercent: 0,
  });
  const [bookingDraft, setBookingDraft] = useState({
    defaultPrepMinutes: 10,
    defaultBufferMinutes: 10,
    maxGuestsPerBooking: 6,
    maxRecurringWeeks: 12,
    allowWaitlist: true,
  });
  const [domainDrafts, setDomainDrafts] = useState<Record<string, Record<string, string | number | boolean>>>({});
  const [previewAmount, setPreviewAmount] = useState(1_000_000);
  const [previewHours, setPreviewHours] = useState(12);
  const [previewResult, setPreviewResult] = useState<PolicyPreviewResult | null>(null);

  const isOfficial = publicData?.appMode === 'official';

  const loadPreview = useCallback(async (paidAmountVnd: number, hoursBeforeAppointment: number, branchId?: string) => {
    try {
      const res = await apiFetch<PolicyPreviewResult>('/api/config/policy-preview', {
        method: 'POST',
        body: JSON.stringify({ paidAmountVnd, hoursBeforeAppointment, branchId: branchId || undefined }),
      });
      setPreviewResult(res);
    } catch {
      // ignore preview error
    }
  }, [apiFetch]);

  const loadAll = useCallback(async () => {
    if (isOfficial) return;
    try {
      const [sim, cfg] = await Promise.all([
        apiFetch<SimulationStatePayload>('/api/admin/simulations'),
        apiFetch<RuntimeConfigPayload>('/api/admin/config-center'),
      ]);
      setSimState(sim);
      setConfigState(cfg);
      setCancelDraft(cfg.draft.cancellationPolicy);
      setBookingDraft(cfg.draft.bookingPolicy);
      setDomainDrafts(cfg.domainSettings);
      await loadPreview(previewAmount, previewHours, selectedBranchId);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    }
  }, [apiFetch, isOfficial, loadPreview, previewAmount, previewHours, pushToast, selectedBranchId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (isOfficial) {
    return (
      <div className="p-8 rounded-xl border border-[#9B3030]/30 bg-[#FFFFFF] dark:bg-[#18201E] text-center space-y-2">
        <ShieldAlert className="w-6 h-6 mx-auto text-[#9B3030]" />
        <h2 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.officialBlockedTitle}</h2>
        <p className="text-xs text-[#6F7D79] max-w-md mx-auto">{s.officialBlockedDesc}</p>
      </div>
    );
  }

  const handleScenarioChange = async (adapterId: string, scenario: string) => {
    try {
      await apiFetch(`/api/admin/simulations/${adapterId}/scenario`, {
        method: 'PATCH',
        body: JSON.stringify({ scenario }),
      });
      setSimState((prev) =>
        prev ? { ...prev, adapters: prev.adapters.map((a) => (a.id === adapterId ? { ...a, activeScenario: scenario } : a)) } : prev
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    }
  };

  const handleRunSimulation = async (adapterId: string, scenario: string) => {
    setRunningId(adapterId);
    try {
      const res = await apiFetch<{ log: SimulationLogItem }>(`/api/admin/simulations/${adapterId}/run`, {
        method: 'POST',
        body: JSON.stringify({
          scenario,
          idempotencyKey: adapterId === 'webhook_delivery' ? `wh_demo_${adapterId}_${scenario}` : undefined,
        }),
      });
      const updated = await apiFetch<SimulationStatePayload>('/api/admin/simulations');
      setSimState(updated);
      pushToast(`${adapterTexts[adapterId]?.name || adapterId} → ${scenarioLabels[res.log.scenario] || res.log.scenario}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    } finally {
      setRunningId(null);
    }
  };

  const handleSavePolicy = async (section: 'cancellationPolicy' | 'bookingPolicy', mode: 'draft' | 'publish') => {
    setSaving(true);
    try {
      const payload = section === 'cancellationPolicy' ? cancelDraft : bookingDraft;
      const res = await apiFetch<RuntimeConfigPayload>(`/api/admin/config-center/${section}`, {
        method: 'PATCH',
        body: JSON.stringify({ ...payload, mode, branchId: selectedBranchId || undefined }),
      });
      setConfigState(res);
      await loadPreview(previewAmount, previewHours, selectedBranchId);
      pushToast(mode === 'draft' ? s.draftBadge : s.publishedBadge, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDomain = async (domainKey: string) => {
    setSaving(true);
    try {
      const res = await apiFetch<RuntimeConfigPayload>(`/api/admin/config-center/domain/${domainKey}`, {
        method: 'PATCH',
        body: JSON.stringify(domainDrafts[domainKey] || {}),
      });
      setConfigState(res);
      setCancelDraft(res.draft.cancellationPolicy);
      setBookingDraft(res.draft.bookingPolicy);
      await loadPreview(previewAmount, previewHours, selectedBranchId);
      pushToast(`${domainLabels[domainKey] || domainKey} · ${s.publishedBadge}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishDraft = async () => {
    setSaving(true);
    try {
      const res = await apiFetch<RuntimeConfigPayload>('/api/admin/config-center/publish', {
        method: 'POST',
        body: JSON.stringify({ effectiveDate }),
      });
      setConfigState(res);
      await loadPreview(previewAmount, previewHours, selectedBranchId);
      pushToast(`v${res.activeVersion} · ${s.publishedBadge}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreRevision = async (revisionId: string) => {
    setSaving(true);
    try {
      const res = await apiFetch<RuntimeConfigPayload>(`/api/admin/config-center/restore/${revisionId}`, {
        method: 'POST',
      });
      setConfigState(res);
      setCancelDraft(res.values.cancellationPolicy);
      setBookingDraft(res.values.bookingPolicy);
      setDomainDrafts(res.domainSettings);
      await loadPreview(previewAmount, previewHours, selectedBranchId);
      pushToast(`v${res.activeVersion} · ${s.restoreBtn}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'ERROR', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetConfig = async () => {
    const res = await apiFetch<RuntimeConfigPayload>('/api/admin/config-center/reset', { method: 'POST' });
    setConfigState(res);
    setCancelDraft(res.values.cancellationPolicy);
    setBookingDraft(res.values.bookingPolicy);
    setDomainDrafts(res.domainSettings);
    await loadPreview(previewAmount, previewHours, selectedBranchId);
    pushToast(s.resetAllBtn, 'success');
  };

  const branches = publicData?.branches ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.title}</h2>
          <p className="text-xs text-[#6F7D79] mt-0.5">{s.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg">
          {([
            ['adapters', s.adaptersTab, Zap],
            ['outbox', `${s.outboxTab} (${simState?.outboxCount ?? 0})`, Inbox],
            ['domains', s.domainsTab, Sliders],
            ['revisions', `${s.revisionsTab} (${configState?.revisions.length ?? 0})`, History],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setSubTab(key)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded cursor-pointer whitespace-nowrap ${
                subTab === key ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'adapters' && (
        <div className="space-y-4">
          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.adaptersTab} ({simState?.adapters.length ?? 0}/12)</span>
              <span className="font-mono text-[10px] text-[#9B6418] dark:text-[#E3BA78]">{s.simulatedOnlyBanner}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                  {(simState?.adapters ?? []).map((ad) => (
                    <tr key={ad.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-[#222D2A] dark:text-[#EDEAE2]">{adapterTexts[ad.id]?.name || ad.name}</div>
                        <div className="text-[11px] text-[#6F7D79]">{adapterTexts[ad.id]?.note || ad.note}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={ad.activeScenario}
                          onChange={(e) => void handleScenarioChange(ad.id, e.target.value)}
                          className="px-2 py-1 text-xs rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#111715]"
                        >
                          {ad.supportedScenarios.map((sc) => (
                            <option key={sc} value={sc}>{scenarioLabels[sc] || sc}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => void handleRunSimulation(ad.id, ad.activeScenario)}
                          disabled={runningId === ad.id}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Play className="w-3 h-3" />
                          {runningId === ad.id ? s.runningBtn : s.runBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs font-semibold">
              {s.recentLogs} ({simState?.recentLogs.length ?? 0})
            </div>
            {(simState?.recentLogs ?? []).length === 0 ? (
              <div className="px-4 py-5 text-xs text-[#6F7D79] text-center">{s.noLogs}</div>
            ) : (
              <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6 max-h-56 overflow-y-auto">
                {(simState?.recentLogs ?? []).map((log) => (
                  <div key={log.id} className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-[#222D2A] dark:text-[#EDEAE2]">{log.message}</span>
                    <span className="font-mono text-[10px] text-[#6F7D79]">{log.latencyMs}ms · {formatDate(log.timestamp, locale)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'outbox' && (
        <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs font-semibold">
            {s.outboxTab} ({simState?.outboxCount ?? 0})
          </div>
          {(simState?.outbox ?? []).length === 0 ? (
            <div className="px-4 py-8 text-xs text-[#6F7D79] text-center">{s.emptyOutbox}</div>
          ) : (
            <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
              {(simState?.outbox ?? []).map((item) => (
                <div key={item.id} className="px-4 py-3 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">[{item.channel.toUpperCase()}] {item.subject}</span>
                    <span className="font-mono text-[10px] text-[#164B43] dark:text-[#8EAEA0]">{item.status}</span>
                  </div>
                  <div className="text-[11px] text-[#53615D] dark:text-[#B5C1BC]">{item.body}</div>
                  <div className="font-mono text-[10px] text-[#6F7D79]">{item.recipient} · {formatDate(item.createdAt, locale)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'domains' && (
        <div className="space-y-4">
          {/* Scope, Branch Override & Draft/Publish Controls */}
          <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[#6F7D79]">{s.scopeLabel}: v{configState?.activeVersion ?? 1}</span>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#111715]"
              >
                <option value="">{s.orgDefaultOption}</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                aria-label={s.effectiveDateLabel}
                className="px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {configState?.hasUnpublishedChanges && (
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F8F5ED] dark:bg-[#202A27] text-[#9B6418]">{s.draftBadge}</span>
              )}
              <button
                onClick={() => void handlePublishDraft()}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] font-semibold cursor-pointer disabled:opacity-50"
              >
                {s.publishBtn}
              </button>
              <button
                onClick={() => void handleResetConfig()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {s.resetAllBtn}
              </button>
            </div>
          </div>

          <div className="text-[11px] text-[#9B6418] dark:text-[#E3BA78] px-1">{s.taxDisclaimer}</div>

          {/* Core Policy Editors + Live Refund Preview */}
          <div className="grid lg:grid-cols-2 gap-4">
            <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3 text-xs">
              <div className="font-semibold">{domainLabels.cancellation_policies}</div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['fullRefundHours', 'partialRefundHours', 'partialRefundPercent', 'noShowRefundPercent'] as const).map((k) => (
                  <label key={k} className="space-y-0.5">
                    <span className="text-[11px] text-[#6F7D79]">{k}</span>
                    <input
                      type="number"
                      value={cancelDraft[k]}
                      onChange={(e) => setCancelDraft((d) => ({ ...d, [k]: Number(e.target.value) || 0 }))}
                      className="w-full px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                    />
                  </label>
                ))}
              </div>
              <div className="flex gap-2">
                <button onClick={() => void handleSavePolicy('cancellationPolicy', 'draft')} disabled={saving} className="flex-1 py-1.5 rounded-lg border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] font-medium cursor-pointer">{s.saveDraftBtn}</button>
                <button onClick={() => void handleSavePolicy('cancellationPolicy', 'publish')} disabled={saving} className="flex-1 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] font-semibold cursor-pointer">{s.publishBtn}</button>
              </div>
              <div className="p-3 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] space-y-2">
                <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">{s.refundPreviewTitle}</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={previewAmount} onChange={(e) => setPreviewAmount(Number(e.target.value) || 0)} className="px-2 py-1 rounded border border-[#222D2A]/15 bg-[#FFFFFF] dark:bg-[#111715] font-mono" aria-label={s.paidVndLabel} />
                  <input type="number" value={previewHours} onChange={(e) => setPreviewHours(Number(e.target.value) || 0)} className="px-2 py-1 rounded border border-[#222D2A]/15 bg-[#FFFFFF] dark:bg-[#111715] font-mono" aria-label={s.hoursBeforeLabel} />
                </div>
                <div className="flex items-center justify-between">
                  <button onClick={() => void loadPreview(previewAmount, previewHours, selectedBranchId)} className="px-2 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] cursor-pointer">{s.recalculateBtn}</button>
                  {previewResult && (
                    <span className="font-mono font-semibold">{formatVnd(previewResult.refund.refundVnd, locale)} ({previewResult.refund.refundPercent}%)</span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3 text-xs">
              <div className="font-semibold">{domainLabels.booking_policies}</div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['defaultPrepMinutes', 'defaultBufferMinutes', 'maxGuestsPerBooking', 'maxRecurringWeeks'] as const).map((k) => (
                  <label key={k} className="space-y-0.5">
                    <span className="text-[11px] text-[#6F7D79]">{k}</span>
                    <input
                      type="number"
                      value={bookingDraft[k]}
                      onChange={(e) => setBookingDraft((d) => ({ ...d, [k]: Number(e.target.value) || 0 }))}
                      className="w-full px-2 py-1 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                    />
                  </label>
                ))}
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={bookingDraft.allowWaitlist} onChange={(e) => setBookingDraft((d) => ({ ...d, allowWaitlist: e.target.checked }))} />
                <span>allowWaitlist</span>
              </label>
              <div className="flex gap-2">
                <button onClick={() => void handleSavePolicy('bookingPolicy', 'draft')} disabled={saving} className="flex-1 py-1.5 rounded-lg border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] font-medium cursor-pointer">{s.saveDraftBtn}</button>
                <button onClick={() => void handleSavePolicy('bookingPolicy', 'publish')} disabled={saving} className="flex-1 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] font-semibold cursor-pointer">{s.publishBtn}</button>
              </div>
            </div>
          </div>

          {/* All 35 Editable Configuration Domains */}
          <div className="p-4 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{s.domainsTab}</span>
              <span className="font-mono text-[#6F7D79]">{configState?.domainCount ?? 35} {s.domainCountLabel}</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {(configState?.domains ?? []).map((dom) => {
                const isOpen = expandedDomain === dom.key;
                const draft = domainDrafts[dom.key] || dom.defaultSettings;
                return (
                  <div key={dom.key} className={`p-3 rounded-lg border ${isOpen ? 'border-[#164B43] dark:border-[#8EAEA0]' : 'border-[#222D2A]/10 dark:border-[#EDEAE2]/10'}`}>
                    <button
                      onClick={() => setExpandedDomain(isOpen ? null : dom.key)}
                      className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <span className="font-medium text-[#222D2A] dark:text-[#EDEAE2]">{domainLabels[dom.key] || dom.label}</span>
                      <span className="font-mono text-[10px] text-[#6F7D79]">{s.groups[dom.group] || dom.group}</span>
                    </button>
                    {isOpen && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#222D2A]/10 dark:border-[#EDEAE2]/10 space-y-2">
                        {Object.entries(draft).map(([fk, fv]) => (
                          <label key={fk} className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-[#6F7D79] truncate">{fk}</span>
                            {typeof fv === 'boolean' ? (
                              <input
                                type="checkbox"
                                checked={fv}
                                onChange={(e) => setDomainDrafts((prev) => ({ ...prev, [dom.key]: { ...draft, [fk]: e.target.checked } }))}
                              />
                            ) : (
                              <input
                                type={typeof fv === 'number' ? 'number' : 'text'}
                                value={fv}
                                onChange={(e) => setDomainDrafts((prev) => ({
                                  ...prev,
                                  [dom.key]: { ...draft, [fk]: typeof fv === 'number' ? Number(e.target.value) : e.target.value },
                                }))}
                                className="w-28 px-1.5 py-0.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono text-right"
                              />
                            )}
                          </label>
                        ))}
                        <button
                          onClick={() => void handleSaveDomain(dom.key)}
                          disabled={saving}
                          className="w-full py-1 rounded bg-[#164B43] text-[#F8F5ED] text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {s.publishBtn}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'revisions' && (
        <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs font-semibold">
            {s.revisionsTab} ({configState?.revisions.length ?? 0})
          </div>
          {(configState?.revisions ?? []).length === 0 ? (
            <div className="px-4 py-8 text-xs text-[#6F7D79] text-center">{s.noRevisions}</div>
          ) : (
            <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
              {(configState?.revisions ?? []).map((rev) => (
                <div key={rev.revisionId} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold">v{rev.version} · {rev.note}</div>
                    <div className="font-mono text-[10px] text-[#6F7D79]">{s.effectiveDateLabel}: {rev.effectiveDate} · {formatDate(rev.publishedAt, locale)}</div>
                  </div>
                  <button
                    onClick={() => void handleRestoreRevision(rev.revisionId)}
                    className="px-3 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-medium cursor-pointer"
                  >
                    {s.restoreBtn}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
