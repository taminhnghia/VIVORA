import crypto from 'node:crypto';
import type { AppMode, Locale } from '../src/shared/types.ts';
import type { AppDataset } from './seed.ts';

export type SimulationScenario =
  | 'SUCCESS'
  | 'PENDING'
  | 'FAILED'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'RETRY'
  | 'EXPIRED';

export const ALL_SIMULATION_SCENARIOS: SimulationScenario[] = [
  'SUCCESS',
  'PENDING',
  'FAILED',
  'TIMEOUT',
  'CANCELLED',
  'RETRY',
  'EXPIRED',
];

export type SimulationAdapterId =
  | 'supabase'
  | 'google_oauth'
  | 'payos'
  | 'smtp'
  | 'sms'
  | 'push_notifications'
  | 'gemini_ai'
  | 'map_services'
  | 'shipping'
  | 'invoice_services'
  | 'webhook_delivery'
  | 'external_partner_apis';

export interface SimulationAdapterDef {
  id: SimulationAdapterId;
  name: string;
  category: string;
  supportedScenarios: SimulationScenario[];
  defaultScenario: SimulationScenario;
  note: string;
}

export interface SimulationExecutionLog {
  id: string;
  scopeKey: string;
  adapterId: SimulationAdapterId;
  adapterName: string;
  scenario: SimulationScenario;
  simulated: true;
  externalCallMade: false;
  deduplicated?: boolean;
  linkedRecordId?: string;
  latencyMs: number;
  messageKey: string;
  message: string;
  timestamp: string;
  actorId: string;
}

export interface OutboxRecord {
  id: string;
  scopeKey: string;
  channel: 'smtp' | 'sms' | 'push_notifications';
  recipient: string;
  subject: string;
  body: string;
  status: 'delivered_sandbox' | 'pending_sandbox' | 'failed_sandbox' | 'retry_scheduled' | 'expired_sandbox';
  simulated: true;
  externalCallMade: false;
  createdAt: string;
}

interface ScopedSimulationState {
  scenarioOverrides: Map<SimulationAdapterId, SimulationScenario>;
  executionLogs: SimulationExecutionLog[];
  outbox: OutboxRecord[];
  webhookKeys: Set<string>;
}

export const SIMULATION_ADAPTERS_12: SimulationAdapterDef[] = [
  { id: 'supabase', name: 'Supabase PostgreSQL & Auth', category: 'database', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates isolated DB query, transaction & RLS responses.' },
  { id: 'google_oauth', name: 'Google OAuth / One-Tap', category: 'identity', supportedScenarios: ['SUCCESS', 'FAILED', 'TIMEOUT', 'CANCELLED', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Simulates Google ID token claim verification without real token exchange.' },
  { id: 'payos', name: 'PayOS Payment Gateway', category: 'payments', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates VietQR link creation & signed webhook callback; zero real money moves.' },
  { id: 'smtp', name: 'SMTP / Email Delivery', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Writes simulated booking/receipt emails into scoped workspace outbox.' },
  { id: 'sms', name: 'SMS Gateway', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Writes simulated OTP & reminder SMS into scoped workspace outbox.' },
  { id: 'push_notifications', name: 'Web Push Notifications', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Writes simulated push queue entries into outbox and notifications.' },
  { id: 'gemini_ai', name: 'Gemini AI Concierge', category: 'ai', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates AI-assisted non-clinical concierge guidance.' },
  { id: 'map_services', name: 'Map & Geocoding Services', category: 'maps', supportedScenarios: ['SUCCESS', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates district geocoding & distance matrix responses.' },
  { id: 'shipping', name: 'Shipping & Fulfillment', category: 'commerce', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Updates sandbox order fulfillment & delivery milestones.' },
  { id: 'invoice_services', name: 'E-Invoice Services', category: 'finance', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'CANCELLED', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates VAT e-invoice draft & issuance codes.' },
  { id: 'webhook_delivery', name: 'Webhook Delivery Engine', category: 'platform', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Simulates HMAC-signed callback delivery & idempotent retry deduplication.' },
  { id: 'external_partner_apis', name: 'External Partner APIs (ViecAI / Vendors)', category: 'ecosystem', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates career feed & supplier inventory API exchanges.' },
];

// Strictly scoped per authenticated sandbox workspace (never process-global shared overrides/logs)
const stateByScope = new Map<string, ScopedSimulationState>();

function getScopeState(scopeKey: string): ScopedSimulationState {
  const safeScope = scopeKey || 'default';
  let st = stateByScope.get(safeScope);
  if (!st) {
    st = {
      scenarioOverrides: new Map<SimulationAdapterId, SimulationScenario>(),
      executionLogs: [],
      outbox: [],
      webhookKeys: new Set<string>(),
    };
    stateByScope.set(safeScope, st);
  }
  return st;
}

export function clearSimulationScope(scopeKey: string): void {
  stateByScope.delete(scopeKey || 'default');
}

export function assertSimulationAllowed(appMode: AppMode): void {
  if (appMode === 'official') {
    throw new Error('SIMULATION_DISABLED_IN_OFFICIAL');
  }
}

export function getSimulationState(appMode: AppMode, scopeKey = 'default') {
  assertSimulationAllowed(appMode);
  const st = getScopeState(scopeKey);
  const adapters = SIMULATION_ADAPTERS_12.map((def) => ({
    ...def,
    activeScenario: st.scenarioOverrides.get(def.id) ?? def.defaultScenario,
  }));
  return {
    appMode,
    scopeKey: scopeKey || 'default',
    simulatedOnly: true,
    externalCallsBlocked: true,
    adapters,
    recentLogs: st.executionLogs.slice(0, 40),
    outboxCount: st.outbox.length,
    outbox: st.outbox.slice(0, 40),
  };
}

export function getSimulationOutbox(appMode: AppMode, scopeKey = 'default'): OutboxRecord[] {
  assertSimulationAllowed(appMode);
  return getScopeState(scopeKey).outbox.slice(0, 50);
}

export function setAdapterScenario(
  appMode: AppMode,
  adapterId: SimulationAdapterId,
  scenario: SimulationScenario,
  scopeKey = 'default'
) {
  assertSimulationAllowed(appMode);
  const def = SIMULATION_ADAPTERS_12.find((a) => a.id === adapterId);
  if (!def) throw new Error('ADAPTER_NOT_FOUND');
  if (!def.supportedScenarios.includes(scenario)) {
    throw new Error('SCENARIO_NOT_SUPPORTED');
  }
  getScopeState(scopeKey).scenarioOverrides.set(adapterId, scenario);
  return { ...def, activeScenario: scenario, scopeKey: scopeKey || 'default' };
}

function mapOutboxStatus(scenario: SimulationScenario): OutboxRecord['status'] {
  if (scenario === 'SUCCESS') return 'delivered_sandbox';
  if (scenario === 'PENDING') return 'pending_sandbox';
  if (scenario === 'RETRY') return 'retry_scheduled';
  if (scenario === 'EXPIRED') return 'expired_sandbox';
  return 'failed_sandbox';
}

export function runAdapterSimulation(params: {
  appMode: AppMode;
  adapterId: SimulationAdapterId;
  scenario?: SimulationScenario;
  actorId: string;
  scopeKey?: string;
  dataset?: AppDataset;
  linkedRecordId?: string;
  recipient?: string;
  subject?: string;
  body?: string;
  idempotencyKey?: string;
}): SimulationExecutionLog {
  assertSimulationAllowed(params.appMode);
  const scopeKey = params.scopeKey || 'default';
  const st = getScopeState(scopeKey);
  const def = SIMULATION_ADAPTERS_12.find((a) => a.id === params.adapterId);
  if (!def) throw new Error('ADAPTER_NOT_FOUND');
  const scenario = params.scenario ?? st.scenarioOverrides.get(def.id) ?? def.defaultScenario;
  if (!def.supportedScenarios.includes(scenario)) {
    throw new Error('SCENARIO_NOT_SUPPORTED');
  }

  // Webhook idempotency check: repeated keys are recorded as deduplicated without double side effects
  if (params.adapterId === 'webhook_delivery' && params.idempotencyKey) {
    if (st.webhookKeys.has(params.idempotencyKey)) {
      const dupLog: SimulationExecutionLog = {
        id: `sim_${crypto.randomUUID().slice(0, 8)}`,
        scopeKey,
        adapterId: def.id,
        adapterName: def.name,
        scenario,
        simulated: true,
        externalCallMade: false,
        deduplicated: true,
        linkedRecordId: params.linkedRecordId,
        latencyMs: 6,
        messageKey: 'sim.webhook.deduplicated',
        message: `SIMULATED:${def.id}:DEDUPLICATED:${params.idempotencyKey}`,
        timestamp: new Date().toISOString(),
        actorId: params.actorId,
      };
      st.executionLogs.unshift(dupLog);
      return dupLog;
    }
    st.webhookKeys.add(params.idempotencyKey);
  }

  const timestamp = new Date().toISOString();

  // Connect notification adapters to scoped workspace outbox + app notifications
  if (params.adapterId === 'smtp' || params.adapterId === 'sms' || params.adapterId === 'push_notifications') {
    const outboxEntry: OutboxRecord = {
      id: `out_${crypto.randomUUID().slice(0, 8)}`,
      scopeKey,
      channel: params.adapterId,
      recipient: params.recipient || 'sandbox@demo.vivora.asia',
      subject: params.subject || `VIVORA ${params.adapterId.toUpperCase()} (${scenario})`,
      body: params.body || `[${scenario}] Sandbox notification linked to ${params.linkedRecordId || 'workspace'}.`,
      status: mapOutboxStatus(scenario),
      simulated: true,
      externalCallMade: false,
      createdAt: timestamp,
    };
    st.outbox.unshift(outboxEntry);
    if (st.outbox.length > 100) st.outbox.length = 100;

    if (params.dataset && scenario === 'SUCCESS') {
      const text: Record<Locale, string> = {
        'vi-VN': outboxEntry.subject,
        en: outboxEntry.subject,
        'zh-CN': outboxEntry.subject,
        'ja-JP': outboxEntry.subject,
        'ko-KR': outboxEntry.subject,
      };
      params.dataset.notifications.unshift({
        id: `ntf_${crypto.randomUUID().slice(0, 8)}`,
        userId: params.actorId,
        title: text,
        body: {
          'vi-VN': outboxEntry.body,
          en: outboxEntry.body,
          'zh-CN': outboxEntry.body,
          'ja-JP': outboxEntry.body,
          'ko-KR': outboxEntry.body,
        },
        read: false,
        createdAt: timestamp,
      });
    }
  }

  // Connect PayOS payment simulation to real sandbox orders/appointments (never confirms unpaid on failure!)
  if (params.adapterId === 'payos' && params.dataset && params.linkedRecordId) {
    const ord = params.dataset.orders.find((o) => o.id === params.linkedRecordId);
    if (ord) {
      if (scenario === 'SUCCESS') {
        ord.paymentStatus = 'sandbox_paid';
        ord.status = 'confirmed';
      } else if (scenario === 'PENDING' || scenario === 'RETRY') {
        ord.paymentStatus = 'pending_verification';
        ord.status = 'pending';
      } else {
        ord.paymentStatus = 'pending_verification';
        ord.status = 'cancelled';
      }
    }
    const apt = params.dataset.appointments.find((a) => a.id === params.linkedRecordId);
    if (apt) {
      if (scenario === 'SUCCESS') {
        apt.paymentStatus = 'sandbox_paid';
        apt.status = 'confirmed';
      } else if (scenario === 'PENDING' || scenario === 'RETRY') {
        apt.paymentStatus = 'pending_provider';
        apt.status = 'pending';
      } else {
        apt.paymentStatus = 'unpaid';
        apt.status = 'pending';
      }
    }
  }

  // Connect Shipping simulation to real sandbox order fulfillment status
  if (params.adapterId === 'shipping' && params.dataset && params.linkedRecordId) {
    const ord = params.dataset.orders.find((o) => o.id === params.linkedRecordId);
    if (ord && ord.paymentStatus === 'sandbox_paid') {
      if (scenario === 'SUCCESS') ord.status = 'completed';
      else if (scenario === 'PENDING' || scenario === 'RETRY') ord.status = 'preparing';
    }
  }

  const latencyByScenario: Record<SimulationScenario, number> = {
    SUCCESS: 42,
    PENDING: 118,
    FAILED: 95,
    TIMEOUT: 5000,
    CANCELLED: 28,
    RETRY: 210,
    EXPIRED: 14,
  };

  const log: SimulationExecutionLog = {
    id: `sim_${crypto.randomUUID().slice(0, 8)}`,
    scopeKey,
    adapterId: def.id,
    adapterName: def.name,
    scenario,
    simulated: true,
    externalCallMade: false,
    linkedRecordId: params.linkedRecordId,
    latencyMs: latencyByScenario[scenario],
    messageKey: `sim.${def.id}.${scenario.toLowerCase()}`,
    message: `SIMULATED:${def.id}:${scenario}${params.linkedRecordId ? `:${params.linkedRecordId}` : ''}`,
    timestamp,
    actorId: params.actorId,
  };
  st.executionLogs.unshift(log);
  if (st.executionLogs.length > 100) st.executionLogs.length = 100;
  return log;
}
