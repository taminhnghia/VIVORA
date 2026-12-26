import {
  Play,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Zap,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { formatDate, formatVnd } from '../i18n/index.ts';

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
  latencyMs: number;
  message: string;
  timestamp: string;
}

interface SimulationStatePayload {
  appMode: 'build' | 'demo' | 'official';
  simulatedOnly: boolean;
  externalCallsBlocked: boolean;
  adapters: SimulationAdapterItem[];
  recentLogs: SimulationLogItem[];
}

interface ConfigDomainItem {
  key: string;
  label: string;
  group: string;
  affectsDownstream: boolean;
  description: string;
}

interface RuntimeConfigPayload {
  appMode: 'build' | 'demo' | 'official';
  scopeKey: string;
  domainCount: number;
  domains: ConfigDomainItem[];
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
    };
    loyaltyPolicy: {
      vndPerPoint: number;
      expiryMonths: number;
      allowStackWithVoucher: boolean;
    };
  };
}

interface PolicyPreviewResult {
  scopeKey: string;
  refund: {
    refundVnd: number;
    refundPercent: number;
    policyTier: string;
  };
}

export const SimulationConfigPanel: React.FC = () => {
  const { locale, apiFetch, pushToast, publicData } = useApp();
  const [simState, setSimState] = useState<SimulationStatePayload | null>(null);
  const [configState, setConfigState] = useState<RuntimeConfigPayload | null>(null);
  const [subTab, setSubTab] = useState<'adapters' | 'config'>('adapters');
  const [runningId, setRunningId] = useState<string | null>(null);
  const [savingPolicy, setSavingPolicy] = useState(false);

  // Editable policy drafts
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

  // Live downstream preview state
  const [previewAmount, setPreviewAmount] = useState(1_000_000);
  const [previewHours, setPreviewHours] = useState(12);
  const [previewResult, setPreviewResult] = useState<PolicyPreviewResult | null>(null);

  const isOfficial = publicData?.appMode === 'official';

  const loadPreview = useCallback(async (paidAmountVnd: number, hoursBeforeAppointment: number) => {
    try {
      const res = await apiFetch<PolicyPreviewResult>('/api/config/policy-preview', {
        method: 'POST',
        body: JSON.stringify({ paidAmountVnd, hoursBeforeAppointment }),
      });
      setPreviewResult(res);
    } catch {
      // silent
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
      setCancelDraft(cfg.values.cancellationPolicy);
      setBookingDraft(cfg.values.bookingPolicy);
      await loadPreview(previewAmount, previewHours);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to load simulations', 'error');
    }
  }, [apiFetch, isOfficial, loadPreview, previewAmount, previewHours, pushToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  if (isOfficial) {
    return (
      <div className="p-8 rounded-xl border border-[#9B3030]/30 bg-[#FFFFFF] dark:bg-[#18201E] text-center space-y-2">
        <ShieldAlert className="w-6 h-6 mx-auto text-[#9B3030]" />
        <h2 className="text-base font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
          Simulation Adapters Disabled in OFFICIAL Mode
        </h2>
        <p className="text-xs text-[#6F7D79] max-w-md mx-auto">
          All synthetic simulation adapters are strictly blocked in production official mode.
        </p>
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
        prev
          ? {
              ...prev,
              adapters: prev.adapters.map((a) =>
                a.id === adapterId ? { ...a, activeScenario: scenario } : a
              ),
            }
          : prev
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update scenario', 'error');
    }
  };

  const handleRunSimulation = async (adapterId: string, scenario: string) => {
    setRunningId(adapterId);
    try {
      const res = await apiFetch<{ log: SimulationLogItem }>(`/api/admin/simulations/${adapterId}/run`, {
        method: 'POST',
        body: JSON.stringify({ scenario }),
      });
      setSimState((prev) =>
        prev ? { ...prev, recentLogs: [res.log, ...prev.recentLogs].slice(0, 30) } : prev
      );
      pushToast(`[SIMULATED] ${res.log.adapterName} → ${res.log.scenario}`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Simulation failed', 'error');
    } finally {
      setRunningId(null);
    }
  };

  const handleSaveCancellationPolicy = async () => {
    setSavingPolicy(true);
    try {
      const res = await apiFetch<RuntimeConfigPayload>('/api/admin/config-center/cancellationPolicy', {
        method: 'PATCH',
        body: JSON.stringify(cancelDraft),
      });
      setConfigState((prev) => (prev ? { ...prev, values: res.values } : prev));
      await loadPreview(previewAmount, previewHours);
      pushToast('Cancellation policy updated — refund preview recalculated', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save policy', 'error');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSaveBookingPolicy = async () => {
    setSavingPolicy(true);
    try {
      const res = await apiFetch<RuntimeConfigPayload>('/api/admin/config-center/bookingPolicy', {
        method: 'PATCH',
        body: JSON.stringify(bookingDraft),
      });
      setConfigState((prev) => (prev ? { ...prev, values: res.values } : prev));
      pushToast('Booking policy updated — Booking 5.0 defaults active', 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save policy', 'error');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleResetConfig = async () => {
    const res = await apiFetch<{ values: RuntimeConfigPayload['values'] }>('/api/admin/config-center/reset', {
      method: 'POST',
    });
    setConfigState((prev) => (prev ? { ...prev, values: res.values } : prev));
    setCancelDraft(res.values.cancellationPolicy);
    setBookingDraft(res.values.bookingPolicy);
    await loadPreview(previewAmount, previewHours);
    pushToast('Configuration policies reset to defaults', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
            Simulation Adapters & Configuration Center
          </h2>
          <p className="text-xs text-[#6F7D79] mt-0.5">
            12 sandboxed adapters (zero real external calls) · 35 configuration domains with live policy calculation impact.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#EFEBE1] dark:bg-[#18201E] rounded-lg">
          <button
            onClick={() => setSubTab('adapters')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
              subTab === 'adapters' ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            12 Simulation Adapters
          </button>
          <button
            onClick={() => setSubTab('config')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
              subTab === 'config' ? 'bg-[#FFFFFF] dark:bg-[#202A27] text-[#164B43] dark:text-[#EDEAE2]' : 'text-[#53615D]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            35 Config Domains
          </button>
        </div>
      </div>

      {subTab === 'adapters' && (
        <div className="space-y-5">
          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                Safe Sandbox Simulation Matrix ({simState?.adapters.length ?? 0}/12)
              </span>
              <span className="font-mono text-[11px] text-[#9B6418] dark:text-[#E3BA78]">
                SIMULATED ONLY · EXTERNAL CALLS BLOCKED
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-[#6F7D79]">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Adapter</th>
                    <th className="text-left px-4 py-2.5 font-medium">Category</th>
                    <th className="text-left px-4 py-2.5 font-medium">Scenario</th>
                    <th className="text-right px-4 py-2.5 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6">
                  {(simState?.adapters ?? []).map((ad) => (
                    <tr key={ad.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#222D2A] dark:text-[#EDEAE2] flex items-center gap-2">
                          <span>{ad.name}</span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F8F5ED] dark:bg-[#202A27] text-[#9B6418] dark:text-[#E3BA78]">
                            SIMULATED
                          </span>
                        </div>
                        <div className="text-[11px] text-[#6F7D79] mt-0.5">{ad.note}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#6F7D79] uppercase">{ad.category}</td>
                      <td className="px-4 py-3">
                        <select
                          value={ad.activeScenario}
                          onChange={(e) => void handleScenarioChange(ad.id, e.target.value)}
                          className="px-2 py-1 text-xs font-mono rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#FFFFFF] dark:bg-[#111715]"
                        >
                          {ad.supportedScenarios.map((sc) => (
                            <option key={sc} value={sc}>{sc}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => void handleRunSimulation(ad.id, ad.activeScenario)}
                          disabled={runningId === ad.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-[11px] font-semibold cursor-pointer disabled:opacity-50 whitespace-nowrap"
                        >
                          <Play className="w-3 h-3" />
                          {runningId === ad.id ? 'Running…' : 'Run'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 text-xs font-semibold">
              Recent Simulation Log ({simState?.recentLogs.length ?? 0})
            </div>
            {(simState?.recentLogs ?? []).length === 0 ? (
              <div className="px-5 py-6 text-xs text-[#6F7D79] text-center">
                No simulations run yet. Pick any adapter and click Run.
              </div>
            ) : (
              <div className="divide-y divide-[#222D2A]/6 dark:divide-[#EDEAE2]/6 max-h-64 overflow-y-auto">
                {(simState?.recentLogs ?? []).map((log) => (
                  <div key={log.id} className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-mono text-[#6F7D79] mr-2">{log.scenario}</span>
                      <span className="text-[#222D2A] dark:text-[#EDEAE2]">{log.message}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#6F7D79] shrink-0">
                      {log.latencyMs}ms · {formatDate(log.timestamp, locale)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'config' && (
        <div className="space-y-5">
          {/* Live Downstream Policy Editors */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Cancellation Policy (Live Refund Math)</h3>
                <button
                  onClick={() => void handleResetConfig()}
                  className="inline-flex items-center gap-1 text-[11px] text-[#6F7D79] hover:text-[#164B43] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Full Refund Cutoff (hrs)</span>
                  <input
                    type="number"
                    min={1}
                    max={168}
                    value={cancelDraft.fullRefundHours}
                    onChange={(e) => setCancelDraft((d) => ({ ...d, fullRefundHours: Number(e.target.value) || 1 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Partial Refund Cutoff (hrs)</span>
                  <input
                    type="number"
                    min={0}
                    max={168}
                    value={cancelDraft.partialRefundHours}
                    onChange={(e) => setCancelDraft((d) => ({ ...d, partialRefundHours: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Partial Refund (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cancelDraft.partialRefundPercent}
                    onChange={(e) => setCancelDraft((d) => ({ ...d, partialRefundPercent: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">No-Show Refund (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={cancelDraft.noShowRefundPercent}
                    onChange={(e) => setCancelDraft((d) => ({ ...d, noShowRefundPercent: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
              </div>
              <button
                onClick={() => void handleSaveCancellationPolicy()}
                disabled={savingPolicy}
                className="w-full py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Save Cancellation Policy
              </button>

              {/* Live Preview */}
              <div className="p-3.5 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] space-y-2 text-xs">
                <div className="font-semibold text-[#164B43] dark:text-[#8EAEA0]">Live Refund Preview Calculator</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#6F7D79]">Paid (VND)</span>
                    <input
                      type="number"
                      value={previewAmount}
                      onChange={(e) => setPreviewAmount(Number(e.target.value) || 0)}
                      className="w-full px-2 py-1 rounded border border-[#222D2A]/15 bg-[#FFFFFF] dark:bg-[#111715] font-mono text-xs"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[11px] text-[#6F7D79]">Hours Before Slot</span>
                    <input
                      type="number"
                      value={previewHours}
                      onChange={(e) => setPreviewHours(Number(e.target.value) || 0)}
                      className="w-full px-2 py-1 rounded border border-[#222D2A]/15 bg-[#FFFFFF] dark:bg-[#111715] font-mono text-xs"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => void loadPreview(previewAmount, previewHours)}
                    className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] font-medium cursor-pointer"
                  >
                    Recalculate
                  </button>
                  {previewResult && (
                    <span className="font-mono font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
                      {formatVnd(previewResult.refund.refundVnd, locale)} ({previewResult.refund.refundPercent}%)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-4">
              <h3 className="text-sm font-semibold">Booking Policy (Booking 5.0 Defaults)</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Default Prep (min)</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={bookingDraft.defaultPrepMinutes}
                    onChange={(e) => setBookingDraft((d) => ({ ...d, defaultPrepMinutes: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Default Buffer (min)</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={bookingDraft.defaultBufferMinutes}
                    onChange={(e) => setBookingDraft((d) => ({ ...d, defaultBufferMinutes: Number(e.target.value) || 0 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Max Guests / Booking</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={bookingDraft.maxGuestsPerBooking}
                    onChange={(e) => setBookingDraft((d) => ({ ...d, maxGuestsPerBooking: Number(e.target.value) || 1 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[#6F7D79]">Max Recurring Weeks</span>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={bookingDraft.maxRecurringWeeks}
                    onChange={(e) => setBookingDraft((d) => ({ ...d, maxRecurringWeeks: Number(e.target.value) || 1 }))}
                    className="w-full px-2.5 py-1.5 rounded border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-transparent font-mono"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#53615D] dark:text-[#B5C1BC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={bookingDraft.allowWaitlist}
                  onChange={(e) => setBookingDraft((d) => ({ ...d, allowWaitlist: e.target.checked }))}
                />
                Allow automatic waitlist fallback when slots or capacity are full
              </label>
              <button
                onClick={() => void handleSaveBookingPolicy()}
                disabled={savingPolicy}
                className="w-full py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Save Booking Policy
              </button>
              <div className="p-3.5 rounded-lg bg-[#F8F5ED] dark:bg-[#202A27] text-[11px] font-mono text-[#53615D] dark:text-[#B5C1BC] space-y-1">
                <div>Scope: {configState?.scopeKey ?? 'default'}</div>
                <div>VAT Rate: {configState?.values.taxPolicy.vatPercent ?? 8}% · Platform Fee: {configState?.values.commissionPolicy.defaultPlatformPercent ?? 8}%</div>
                <div>Loyalty Ratio: 1 VP / {formatVnd(configState?.values.loyaltyPolicy.vndPerPoint ?? 10000, locale)}</div>
              </div>
            </div>
          </div>

          {/* 35 Domains Registry */}
          <div className="p-5 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">All 35 Configuration Domains</h3>
              <span className="font-mono text-[11px] text-[#6F7D79]">{configState?.domainCount ?? 35} domains</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-xs">
              {(configState?.domains ?? []).map((dom) => (
                <div key={dom.key} className="py-2 border-b border-[#222D2A]/8 dark:border-[#EDEAE2]/8">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#222D2A] dark:text-[#EDEAE2]">{dom.label}</span>
                    <span className="font-mono text-[10px] uppercase text-[#6F7D79]">{dom.group}</span>
                  </div>
                  <p className="text-[11px] text-[#6F7D79] mt-0.5 leading-snug">{dom.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
