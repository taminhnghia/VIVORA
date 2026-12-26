import type { AppMode } from '../src/shared/types.ts';

export type IntegrationProviderId =
  | 'supabase_demo'
  | 'supabase_official'
  | 'google_oauth'
  | 'payos'
  | 'smtp_email'
  | 'gemini_ai'
  | 'map_provider'
  | 'monitoring_sentry'
  | 'vercel_domain';

export interface IntegrationStatusRecord {
  id: IntegrationProviderId;
  provider: string;
  category: 'database' | 'identity' | 'payments' | 'notifications' | 'ai' | 'maps' | 'observability' | 'hosting';
  requiredEnvKeys: string[];
  configured: boolean;
  missingEnvKeys: string[];
  modeRequirement: 'always' | 'demo_only' | 'official_required' | 'optional';
  setupDocPath: string;
  lastTestStatus: 'untested' | 'ok' | 'not_configured' | 'error';
  lastTestedAt: string | null;
  lastLatencyMs: number | null;
  lastNote: string;
}

const lastTestResults = new Map<
  IntegrationProviderId,
  { status: IntegrationStatusRecord['lastTestStatus']; testedAt: string; latencyMs: number | null; note: string }
>();

interface ProviderDef {
  id: IntegrationProviderId;
  provider: string;
  category: IntegrationStatusRecord['category'];
  requiredEnvKeys: string[];
  modeRequirement: IntegrationStatusRecord['modeRequirement'];
  setupDocPath: string;
}

export const INTEGRATION_PROVIDERS: ProviderDef[] = [
  {
    id: 'supabase_demo',
    provider: 'Supabase PostgreSQL (Demo / Build)',
    category: 'database',
    requiredEnvKeys: ['DEMO_SUPABASE_URL', 'DEMO_SUPABASE_SERVICE_ROLE_KEY'],
    modeRequirement: 'demo_only',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#supabase',
  },
  {
    id: 'supabase_official',
    provider: 'Supabase PostgreSQL (Official)',
    category: 'database',
    requiredEnvKeys: ['OFFICIAL_SUPABASE_URL', 'OFFICIAL_SUPABASE_SERVICE_ROLE_KEY'],
    modeRequirement: 'official_required',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#supabase',
  },
  {
    id: 'google_oauth',
    provider: 'Google Identity (One-Tap)',
    category: 'identity',
    requiredEnvKeys: ['GOOGLE_CLIENT_ID', 'VITE_GOOGLE_CLIENT_ID'],
    modeRequirement: 'optional',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#google-oauth',
  },
  {
    id: 'payos',
    provider: 'PayOS Payment Gateway',
    category: 'payments',
    requiredEnvKeys: ['PAYOS_CLIENT_ID', 'PAYOS_API_KEY', 'PAYOS_CHECKSUM_KEY'],
    modeRequirement: 'official_required',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#payos',
  },
  {
    id: 'smtp_email',
    provider: 'SMTP / Transactional Email',
    category: 'notifications',
    requiredEnvKeys: ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
    modeRequirement: 'optional',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#smtp-email',
  },
  {
    id: 'gemini_ai',
    provider: 'Gemini Concierge API',
    category: 'ai',
    requiredEnvKeys: ['GEMINI_API_KEY'],
    modeRequirement: 'optional',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#gemini',
  },
  {
    id: 'map_provider',
    provider: 'MapLibre Tile Provider',
    category: 'maps',
    requiredEnvKeys: ['VITE_MAP_TILE_URL'],
    modeRequirement: 'optional',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#map-provider',
  },
  {
    id: 'monitoring_sentry',
    provider: 'Monitoring & Error Tracking (Sentry)',
    category: 'observability',
    requiredEnvKeys: ['SENTRY_DSN'],
    modeRequirement: 'optional',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#monitoring',
  },
  {
    id: 'vercel_domain',
    provider: 'Vercel Hosting, Domain & DNS',
    category: 'hosting',
    requiredEnvKeys: ['PUBLIC_DOMAIN', 'APP_URL'],
    modeRequirement: 'official_required',
    setupDocPath: 'docs/V7_SERVICE_SETUP.md#vercel-and-dns',
  },
];

function isKeySet(key: string, env: NodeJS.ProcessEnv): boolean {
  const raw = env[key]?.trim();
  if (!raw) return false;
  if (raw === 'MY_GEMINI_API_KEY' || raw === 'MY_APP_URL') return false;
  return true;
}

/**
 * Returns integration readiness metadata WITHOUT ever exposing secret values.
 */
export function getIntegrationReadinessList(
  appMode: AppMode,
  env: NodeJS.ProcessEnv = process.env
): {
  appMode: AppMode;
  providers: IntegrationStatusRecord[];
  configuredCount: number;
  totalCount: number;
  officialBlockers: string[];
} {
  const providers: IntegrationStatusRecord[] = INTEGRATION_PROVIDERS.map((def) => {
    const missingEnvKeys = def.requiredEnvKeys.filter((k) => !isKeySet(k, env));
    const configured = missingEnvKeys.length === 0;
    const prev = lastTestResults.get(def.id);
    return {
      id: def.id,
      provider: def.provider,
      category: def.category,
      requiredEnvKeys: def.requiredEnvKeys,
      configured,
      missingEnvKeys,
      modeRequirement: def.modeRequirement,
      setupDocPath: def.setupDocPath,
      lastTestStatus: prev?.status ?? (configured ? 'untested' : 'not_configured'),
      lastTestedAt: prev?.testedAt ?? null,
      lastLatencyMs: prev?.latencyMs ?? null,
      lastNote: prev?.note ?? (configured ? 'Ready for connectivity test' : `Missing: ${missingEnvKeys.join(', ')}`),
    };
  });

  const officialBlockers: string[] = providers
    .filter((p) => p.modeRequirement === 'official_required' && !p.configured)
    .map((p) => p.id);

  // Strict Demo/Official isolation check
  const demoUrl = env.DEMO_SUPABASE_URL?.trim().replace(/\/+$/, '').toLowerCase();
  const offUrl = env.OFFICIAL_SUPABASE_URL?.trim().replace(/\/+$/, '').toLowerCase();
  if (demoUrl && offUrl && demoUrl === offUrl) {
    officialBlockers.push('IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN');
  }

  return {
    appMode,
    providers,
    configuredCount: providers.filter((p) => p.configured).length,
    totalCount: providers.length,
    officialBlockers,
  };
}

export async function runIntegrationConnectivityTest(
  id: IntegrationProviderId,
  opts: {
    appMode: AppMode;
    pingDb?: () => Promise<{ reachable: boolean; latencyMs: number | null; error: string | null }>;
    env?: NodeJS.ProcessEnv;
  }
): Promise<IntegrationStatusRecord | null> {
  const env = opts.env ?? process.env;
  const list = getIntegrationReadinessList(opts.appMode, env).providers;
  const record = list.find((p) => p.id === id);
  if (!record) return null;

  const nowIso = new Date().toISOString();
  if (!record.configured) {
    const res = {
      status: 'not_configured' as const,
      testedAt: nowIso,
      latencyMs: null,
      note: `Missing env keys: ${record.missingEnvKeys.join(', ')}`,
    };
    lastTestResults.set(id, res);
    return { ...record, lastTestStatus: res.status, lastTestedAt: res.testedAt, lastLatencyMs: res.latencyMs, lastNote: res.note };
  }

  const start = Date.now();
  if ((id === 'supabase_demo' || id === 'supabase_official') && opts.pingDb) {
    const ping = await opts.pingDb();
    const res = {
      status: ping.reachable ? ('ok' as const) : ('error' as const),
      testedAt: nowIso,
      latencyMs: ping.latencyMs ?? Date.now() - start,
      note: ping.reachable ? 'Database reachable' : (ping.error ? 'Connection failed' : 'Unreachable'),
    };
    lastTestResults.set(id, res);
    return { ...record, lastTestStatus: res.status, lastTestedAt: res.testedAt, lastLatencyMs: res.latencyMs, lastNote: res.note };
  }

  // Non-destructive configuration validation (no external paid API call made during test)
  const res = {
    status: 'ok' as const,
    testedAt: nowIso,
    latencyMs: Date.now() - start,
    note: 'Required environment keys are present (no secret values exposed).',
  };
  lastTestResults.set(id, res);
  return { ...record, lastTestStatus: res.status, lastTestedAt: res.testedAt, lastLatencyMs: res.latencyMs, lastNote: res.note };
}
