import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AppMode } from '../src/shared/types.ts';

export interface SupabaseEnvConfig {
  mode: AppMode;
  configured: boolean;
  url: string | null;
  source: 'demo_env' | 'official_env' | 'none';
  isolationError: string | null;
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
  '005_smp06_07_v5_persistence.sql',
  '006_smp08_10_v6_repairs.sql',
];

/**
 * Static PostgreSQL migration validator (SMP 08+09+10).
 * Catches unsupported PG syntax and cross-migration FK/column mismatches before live apply.
 */
export function validateMigrationSql(sql: string, filename: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (/create\s+policy\s+if\s+not\s+exists/i.test(sql)) {
    errors.push(`${filename}: Unsupported PostgreSQL syntax "CREATE POLICY IF NOT EXISTS" (use DROP POLICY IF EXISTS + CREATE POLICY).`);
  }
  if (/organization_id\s+text\b[^,\n]*references\s+organizations\s*\(\s*id\s*\)/i.test(sql)) {
    errors.push(`${filename}: Foreign key type mismatch (organization_id TEXT references organizations(id) UUID).`);
  }
  if (/on\s+appointments\s*\([^)]*\bdate\b[^)]*\btime_slot\b/i.test(sql)) {
    errors.push(`${filename}: Index references non-existent appointments(date, time_slot) columns (use starts_at/ends_at).`);
  }
  const dollarDollarMatches = sql.match(/\$\$/g) ?? [];
  if (dollarDollarMatches.length % 2 !== 0) {
    errors.push(`${filename}: Unbalanced $$ dollar-quoted block.`);
  }
  return { valid: errors.length === 0, errors };
}

function normalizeUrl(url?: string): string | null {
  if (!url) return null;
  return url.trim().replace(/\/+$/, '').toLowerCase() || null;
}

/**
 * STRICT ENVIRONMENT ISOLATION (SMP 06+07):
 * - Removes unsafe shared Supabase fallback between Demo and Official environments.
 * - Requires explicit DEMO_SUPABASE_* for demo/build and OFFICIAL_SUPABASE_* for official.
 * - Rejects identical Supabase project URLs across Demo and Official.
 */
export function resolveSupabaseConfig(
  mode: AppMode,
  env: NodeJS.ProcessEnv = process.env
): SupabaseEnvConfig {
  const demoUrl = normalizeUrl(env.DEMO_SUPABASE_URL);
  const demoKey = env.DEMO_SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
  const offUrl = normalizeUrl(env.OFFICIAL_SUPABASE_URL);
  const offKey = env.OFFICIAL_SUPABASE_SERVICE_ROLE_KEY?.trim() || null;

  if (demoUrl && offUrl && demoUrl === offUrl) {
    return {
      mode,
      configured: false,
      url: null,
      source: 'none',
      isolationError: 'IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN',
    };
  }

  if (mode === 'official') {
    if (offUrl && offKey) {
      return { mode, configured: true, url: offUrl, source: 'official_env', isolationError: null };
    }
    return { mode, configured: false, url: null, source: 'none', isolationError: 'OFFICIAL_SUPABASE_CREDENTIALS_REQUIRED' };
  }

  if (demoUrl && demoKey) {
    return { mode, configured: true, url: demoUrl, source: 'demo_env', isolationError: null };
  }
  return { mode, configured: false, url: null, source: 'none', isolationError: null };
}

function getServiceKeyForMode(mode: AppMode, env: NodeJS.ProcessEnv = process.env): string | undefined {
  if (mode === 'official') {
    return env.OFFICIAL_SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
  }
  return env.DEMO_SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
}

export function createSupabaseRepository(mode: AppMode) {
  const cfg = resolveSupabaseConfig(mode);
  const key = getServiceKeyForMode(mode);
  const client: SupabaseClient | null =
    cfg.configured && cfg.url && key && !cfg.isolationError
      ? createClient(cfg.url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;

  async function ping(): Promise<DbConnectivityStatus> {
    if (cfg.isolationError) {
      return {
        driver: mode === 'official' ? 'supabase_postgres' : 'sandbox_in_memory',
        configured: false,
        reachable: false,
        latencyMs: null,
        source: cfg.source,
        error: cfg.isolationError,
        migrationsExpected: EXPECTED_MIGRATIONS,
      };
    }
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
            : 'DEMO_SUPABASE_NOT_CONFIGURED_USING_SANDBOX_MEMORY',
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
  isolationError?: string | null;
}): { ready: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (opts.isolationError) {
    blockers.push(opts.isolationError);
  }
  if (opts.mode !== 'official') {
    return { ready: blockers.length === 0, blockers };
  }
  if (opts.demoLoginEnabled) blockers.push('DEMO_LOGIN_MUST_BE_FALSE_IN_OFFICIAL');
  if (opts.demoResetEnabled) blockers.push('DEMO_RESET_MUST_BE_FALSE_IN_OFFICIAL');
  if (opts.testDataSeedEnabled) blockers.push('TEST_DATA_SEED_MUST_BE_FALSE_IN_OFFICIAL');
  if (!opts.supabaseConfigured) blockers.push('OFFICIAL_SUPABASE_DATABASE_REQUIRED');
  return { ready: blockers.length === 0, blockers };
}
