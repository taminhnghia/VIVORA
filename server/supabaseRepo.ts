import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppMode } from '../src/shared/types.ts';

export interface SupabaseEnvConfig {
  mode: AppMode;
  configured: boolean;
  url: string | null;
  source: 'demo_env' | 'official_env' | 'shared_env' | 'none';
}

export interface DbConnectivityStatus {
  driver: 'supabase_postgres' | 'sandbox_in_memory';
  configured: boolean;
  reachable: boolean;
  latencyMs: number | null;
  source: SupabaseEnvConfig['source'];
  error: string | null;
  migrationsExpected: string[];
}

export const EXPECTED_MIGRATIONS = [
  '001_initial_schema.sql',
  '002_education_ecosystem.sql',
  '003_smp04_environments_and_commercial.sql',
  '004_smp05_geo_media_community.sql',
];

export function resolveSupabaseConfig(mode: AppMode): SupabaseEnvConfig {
  const demoUrl = process.env.DEMO_SUPABASE_URL;
  const demoKey = process.env.DEMO_SUPABASE_SERVICE_ROLE_KEY;
  const offUrl = process.env.OFFICIAL_SUPABASE_URL;
  const offKey = process.env.OFFICIAL_SUPABASE_SERVICE_ROLE_KEY;
  const sharedUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sharedKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (mode === 'official') {
    if (offUrl && offKey) return { mode, configured: true, url: offUrl, source: 'official_env' };
    if (sharedUrl && sharedKey) return { mode, configured: true, url: sharedUrl, source: 'shared_env' };
    return { mode, configured: false, url: null, source: 'none' };
  }

  if (demoUrl && demoKey) return { mode, configured: true, url: demoUrl, source: 'demo_env' };
  if (sharedUrl && sharedKey) return { mode, configured: true, url: sharedUrl, source: 'shared_env' };
  return { mode, configured: false, url: null, source: 'none' };
}

function getServiceKeyForMode(mode: AppMode): string | undefined {
  if (mode === 'official') {
    return process.env.OFFICIAL_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  }
  return process.env.DEMO_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function createSupabaseRepository(mode: AppMode) {
  const cfg = resolveSupabaseConfig(mode);
  const key = getServiceKeyForMode(mode);
  const client: SupabaseClient | null =
    cfg.configured && cfg.url && key
      ? createClient(cfg.url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;

  async function ping(): Promise<DbConnectivityStatus> {
    if (!client) {
      return {
        driver: 'sandbox_in_memory',
        configured: false,
        reachable: false,
        latencyMs: null,
        source: cfg.source,
        error:
          mode === 'official'
            ? 'OFFICIAL_SUPABASE_CREDENTIALS_REQUIRED'
            : 'SUPABASE_NOT_CONFIGURED_USING_SANDBOX_MEMORY',
        migrationsExpected: EXPECTED_MIGRATIONS,
      };
    }

    const start = Date.now();
    try {
      const { error } = await client.from('organizations').select('id', { head: true, count: 'exact' }).limit(1);
      const latencyMs = Date.now() - start;
      if (error) {
        return {
          driver: 'supabase_postgres',
          configured: true,
          reachable: false,
          latencyMs,
          source: cfg.source,
          error: error.message,
          migrationsExpected: EXPECTED_MIGRATIONS,
        };
      }
      return {
        driver: 'supabase_postgres',
        configured: true,
        reachable: true,
        latencyMs,
        source: cfg.source,
        error: null,
        migrationsExpected: EXPECTED_MIGRATIONS,
      };
    } catch (err) {
      return {
        driver: 'supabase_postgres',
        configured: true,
        reachable: false,
        latencyMs: Date.now() - start,
        source: cfg.source,
        error: err instanceof Error ? err.message : 'DB_PING_FAILED',
        migrationsExpected: EXPECTED_MIGRATIONS,
      };
    }
  }

  async function listPaginated<T>(
    table: string,
    options: { page?: number; limit?: number; organizationId?: string } = {}
  ): Promise<{ rows: T[]; total: number; page: number; limit: number } | null> {
    if (!client) return null;
    const page = Math.max(1, options.page ?? 1);
    const limit = Math.max(1, Math.min(50, options.limit ?? 20));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = client.from(table).select('*', { count: 'exact' }).range(from, to);
    if (options.organizationId) {
      query = query.eq('organization_id', options.organizationId);
    }
    const { data, count, error } = await query;
    if (error) throw new Error(`SUPABASE_QUERY_FAILED:${table}:${error.message}`);
    return { rows: (data as T[]) ?? [], total: count ?? 0, page, limit };
  }

  async function upsertBatch(table: string, rows: Record<string, unknown>[], batchSize = 250): Promise<number> {
    if (!client) throw new Error('SUPABASE_NOT_CONFIGURED');
    let inserted = 0;
    for (let i = 0; i < rows.length; i += batchSize) {
      const slice = rows.slice(i, i + batchSize);
      const { error } = await client.from(table).upsert(slice);
      if (error) throw new Error(`SUPABASE_UPSERT_FAILED:${table}:${error.message}`);
      inserted += slice.length;
    }
    return inserted;
  }

  return {
    config: cfg,
    isConfigured: Boolean(client),
    client,
    ping,
    listPaginated,
    upsertBatch,
  };
}

export function validateOfficialReadiness(opts: {
  mode: AppMode;
  demoLoginEnabled: boolean;
  demoResetEnabled: boolean;
  testDataSeedEnabled: boolean;
  supabaseConfigured: boolean;
}): { ready: boolean; blockers: string[] } {
  if (opts.mode !== 'official') {
    return { ready: true, blockers: [] };
  }
  const blockers: string[] = [];
  if (opts.demoLoginEnabled) blockers.push('DEMO_LOGIN_MUST_BE_FALSE_IN_OFFICIAL');
  if (opts.demoResetEnabled) blockers.push('DEMO_RESET_MUST_BE_FALSE_IN_OFFICIAL');
  if (opts.testDataSeedEnabled) blockers.push('TEST_DATA_SEED_MUST_BE_FALSE_IN_OFFICIAL');
  if (!opts.supabaseConfigured) blockers.push('OFFICIAL_SUPABASE_DATABASE_REQUIRED');
  return { ready: blockers.length === 0, blockers };
}
