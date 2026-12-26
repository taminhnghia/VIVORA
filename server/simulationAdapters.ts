import crypto from 'node:crypto';
import type { AppMode } from '../src/shared/types.ts';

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
  adapterId: SimulationAdapterId;
  adapterName: string;
  scenario: SimulationScenario;
  simulated: true;
  externalCallMade: false;
  latencyMs: number;
  message: string;
  timestamp: string;
  actorId: string;
}

export const SIMULATION_ADAPTERS_12: SimulationAdapterDef[] = [
  { id: 'supabase', name: 'Supabase PostgreSQL & Auth', category: 'database', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates isolated DB query, transaction & RLS responses.' },
  { id: 'google_oauth', name: 'Google OAuth / One-Tap', category: 'identity', supportedScenarios: ['SUCCESS', 'FAILED', 'TIMEOUT', 'CANCELLED', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Simulates Google ID token claim verification without real token exchange.' },
  { id: 'payos', name: 'PayOS Payment Gateway', category: 'payments', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates VietQR link creation & signed webhook callback; zero real money moves.' },
  { id: 'smtp', name: 'SMTP / Email Delivery', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates outbound booking/receipt emails; no email leaves the sandbox.' },
  { id: 'sms', name: 'SMS Gateway', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates OTP & reminder SMS delivery without carrier calls.' },
  { id: 'push_notifications', name: 'Web Push Notifications', category: 'notifications', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Simulates browser/device push queue delivery.' },
  { id: 'gemini_ai', name: 'Gemini AI Concierge', category: 'ai', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates AI-assisted non-clinical concierge guidance.' },
  { id: 'map_services', name: 'Map & Geocoding Services', category: 'maps', supportedScenarios: ['SUCCESS', 'FAILED', 'TIMEOUT', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates district geocoding & distance matrix responses.' },
  { id: 'shipping', name: 'Shipping & Fulfillment', category: 'commerce', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates courier waybill creation & delivery tracking milestones.' },
  { id: 'invoice_services', name: 'E-Invoice Services', category: 'finance', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'CANCELLED', 'RETRY'], defaultScenario: 'SUCCESS', note: 'Simulates VAT e-invoice draft & issuance codes.' },
  { id: 'webhook_delivery', name: 'Webhook Delivery Engine', category: 'platform', supportedScenarios: ['SUCCESS', 'PENDING', 'FAILED', 'TIMEOUT', 'RETRY', 'EXPIRED'], defaultScenario: 'SUCCESS', note: 'Simulates HMAC-signed callback delivery & retry backoff.' },
  { id: 'external_partner_apis', name: 'External Partner APIs (ViecAI / Vendors)', category: 'ecosystem', supportedScenarios: ALL_SIMULATION_SCENARIOS, defaultScenario: 'SUCCESS', note: 'Simulates career feed & supplier inventory API exchanges.' },
];

const scenarioOverrides = new Map<SimulationAdapterId, SimulationScenario>();
const executionLogs: SimulationExecutionLog[] = [];

const SCENARIO_MESSAGES: Record<SimulationScenario, (name: string) => string> = {
  SUCCESS: (name) => `[SIMULATED] ${name} completed successfully.`,
  PENDING: (name) => `[SIMULATED] ${name} accepted and awaiting async confirmation.`,
  FAILED: (name) => `[SIMULATED] ${name} returned a recoverable provider failure.`,
  TIMEOUT: (name) => `[SIMULATED] ${name} exceeded configured timeout window.`,
  CANCELLED: (name) => `[SIMULATED] ${name} operation cancelled before completion.`,
  RETRY: (name) => `[SIMULATED] ${name} scheduled for exponential backoff retry.`,
  EXPIRED: (name) => `[SIMULATED] ${name} token or payment link expired.`,
};

export function assertSimulationAllowed(appMode: AppMode): void {
  if (appMode === 'official') {
    throw new Error('SIMULATION_DISABLED_IN_OFFICIAL');
  }
}

export function getSimulationState(appMode: AppMode) {
  assertSimulationAllowed(appMode);
  const adapters = SIMULATION_ADAPTERS_12.map((def) => ({
    ...def,
    activeScenario: scenarioOverrides.get(def.id) ?? def.defaultScenario,
  }));
  return {
    appMode,
    simulatedOnly: true,
    externalCallsBlocked: true,
    adapters,
    recentLogs: executionLogs.slice(0, 30),
  };
}

export function setAdapterScenario(
  appMode: AppMode,
  adapterId: SimulationAdapterId,
  scenario: SimulationScenario
) {
  assertSimulationAllowed(appMode);
  const def = SIMULATION_ADAPTERS_12.find((a) => a.id === adapterId);
  if (!def) throw new Error('ADAPTER_NOT_FOUND');
  if (!def.supportedScenarios.includes(scenario)) {
    throw new Error('SCENARIO_NOT_SUPPORTED');
  }
  scenarioOverrides.set(adapterId, scenario);
  return { ...def, activeScenario: scenario };
}

export function runAdapterSimulation(params: {
  appMode: AppMode;
  adapterId: SimulationAdapterId;
  scenario?: SimulationScenario;
  actorId: string;
}): SimulationExecutionLog {
  assertSimulationAllowed(params.appMode);
  const def = SIMULATION_ADAPTERS_12.find((a) => a.id === params.adapterId);
  if (!def) throw new Error('ADAPTER_NOT_FOUND');
  const scenario = params.scenario ?? scenarioOverrides.get(def.id) ?? def.defaultScenario;
  if (!def.supportedScenarios.includes(scenario)) {
    throw new Error('SCENARIO_NOT_SUPPORTED');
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
    adapterId: def.id,
    adapterName: def.name,
    scenario,
    simulated: true,
    externalCallMade: false,
    latencyMs: latencyByScenario[scenario],
    message: SCENARIO_MESSAGES[scenario](def.name),
    timestamp: new Date().toISOString(),
    actorId: params.actorId,
  };
  executionLogs.unshift(log);
  if (executionLogs.length > 100) executionLogs.length = 100;
  return log;
}
