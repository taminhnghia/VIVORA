import { CheckCircle2, Plug, RefreshCw, ShieldAlert, XCircle } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { V7_STRINGS } from '../i18n/v7Strings.ts';
import { getSystemVersionInfo } from '../shared/version.ts';

interface IntegrationItem {
  id: string;
  provider: string;
  category: string;
  requiredEnvKeys: string[];
  configured: boolean;
  missingEnvKeys: string[];
  modeRequirement: string;
  setupDocPath: string;
  lastTestStatus: 'untested' | 'ok' | 'not_configured' | 'error';
  lastTestedAt: string | null;
  lastLatencyMs: number | null;
  lastNote: string;
}

interface IntegrationResponse {
  appMode: 'build' | 'demo' | 'official';
  providers: IntegrationItem[];
  configuredCount: number;
  totalCount: number;
  officialBlockers: string[];
}

export const IntegrationReadinessPanel: React.FC = () => {
  const { locale, apiFetch, pushToast } = useApp();
  const s = V7_STRINGS[locale].integrations;
  const sys = V7_STRINGS[locale].system;
  const versionInfo = getSystemVersionInfo();

  const [payload, setPayload] = useState<IntegrationResponse | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await apiFetch<IntegrationResponse>('/api/admin/integrations');
      setPayload(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'LOAD_FAILED');
    }
  }, [apiFetch]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleTest = async (id: string) => {
    try {
      setTestingId(id);
      const updated = await apiFetch<{ integration: IntegrationItem }>(`/api/admin/integrations/${id}/test`, {
        method: 'POST',
      });
      setPayload((prev) =>
        prev
          ? {
              ...prev,
              providers: prev.providers.map((p) => (p.id === id ? updated.integration : p)),
            }
          : prev
      );
      pushToast(`${updated.integration.provider}: ${updated.integration.lastTestStatus}`, 'info');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'TEST_FAILED', 'error');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.title}</h2>
          <p className="text-xs text-[#53615D] dark:text-[#B5C1BC] mt-0.5">{s.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="vivora-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs font-medium cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{s.runTest}</span>
        </button>
      </div>

      {/* System Version Governance Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl p-4 text-xs">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#6F7D79]">{sys.releaseLabel}</p>
          <p className="font-semibold text-[#164B43] dark:text-[#8EAEA0] mt-0.5">{versionInfo.releaseLabel}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#6F7D79]">{sys.versionLabel}</p>
          <p className="font-mono font-semibold text-[#222D2A] dark:text-[#EDEAE2] mt-0.5">{versionInfo.version}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#6F7D79]">{sys.baselineLabel}</p>
          <p className="font-mono text-[#53615D] dark:text-[#B5C1BC] mt-0.5 truncate">{versionInfo.baselineCommit.slice(0, 12)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[#6F7D79]">{sys.toolchainLabel}</p>
          <p className="font-mono text-[#53615D] dark:text-[#B5C1BC] mt-0.5">
            Node {versionInfo.toolchain.node} · Bun {versionInfo.toolchain.bun}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-[#EFEBE1] dark:bg-[#202A27] text-[#53615D] dark:text-[#B5C1BC]">
        <ShieldAlert className="w-4 h-4 text-[#9E7C48] shrink-0" />
        <span>{s.secretNotice}</span>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-[#9B3030]/40 bg-[#9B3030]/10 text-xs text-[#9B3030] dark:text-[#E38B85]">
          {error}
        </div>
      )}

      {payload && (
        <div className="divide-y divide-[#222D2A]/10 dark:divide-[#EDEAE2]/10 bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 rounded-xl overflow-hidden">
          {payload.providers.map((p) => (
            <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Plug className="w-3.5 h-3.5 text-[#164B43] dark:text-[#8EAEA0]" />
                  <span className="text-sm font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{p.provider}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded ${
                      p.configured
                        ? 'bg-[#1D634E]/15 text-[#1D634E] dark:text-[#79C4A8]'
                        : 'bg-[#9B6418]/15 text-[#9B6418] dark:text-[#E3BA78]'
                    }`}
                  >
                    {p.configured ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {p.configured ? s.configured : s.notConfigured}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[#6F7D79] break-all">
                  {s.requiredKeys}: {p.requiredEnvKeys.join(', ')}
                </p>
                <p className="text-[11px] text-[#53615D] dark:text-[#B5C1BC]">
                  {p.lastNote} · {s.setupGuide}: <span className="font-mono">{p.setupDocPath}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-mono text-[#6F7D79]">
                  {p.lastTestStatus === 'ok'
                    ? `${s.testOk}${p.lastLatencyMs !== null ? ` (${p.lastLatencyMs}ms)` : ''}`
                    : p.lastTestStatus === 'error'
                      ? s.testError
                      : s.untested}
                </span>
                <button
                  type="button"
                  disabled={testingId === p.id}
                  onClick={() => void handleTest(p.id)}
                  className="vivora-btn-press px-3 py-1.5 rounded-md bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {testingId === p.id ? s.testing : s.runTest}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
