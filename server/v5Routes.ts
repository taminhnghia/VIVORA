import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Express, NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { AppMode, UserProfile } from '../src/shared/types.ts';
import {
  createV5Repository,
  newV5Id,
  type PayosTransactionRecord,
  type PayosTxStatus,
  type V5Repository,
} from './v5Repo.ts';

export type {
  SkinJournalEntry,
  WaitlistEntry,
  RfqRecord,
  PayosTransactionRecord,
  PayosTxStatus,
} from './v5Repo.ts';

function sortObjDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortObjDeep(item));
  }
  if (value && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortObjDeep((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Official PayOS canonical signature string builder:
 * - Sort top-level keys of `data` alphabetically.
 * - Convert null/undefined -> "", arrays -> JSON with sorted object keys, objects -> JSON with sorted keys.
 * - Join pairs as `key1=value1&key2=value2&...`.
 */
export function canonicalizePayosData(data: Record<string, unknown>): string {
  return Object.keys(data)
    .sort()
    .map((key) => {
      const raw = data[key];
      let val = '';
      if (raw === null || raw === undefined || raw === 'null' || raw === 'undefined') {
        val = '';
      } else if (Array.isArray(raw)) {
        val = JSON.stringify(raw.map((el) => sortObjDeep(el)));
      } else if (typeof raw === 'object') {
        val = JSON.stringify(sortObjDeep(raw));
      } else {
        val = String(raw);
      }
      return `${key}=${val}`;
    })
    .join('&');
}

export function signPayosData(data: Record<string, unknown>, checksumKey: string): string {
  return crypto.createHmac('sha256', checksumKey).update(canonicalizePayosData(data)).digest('hex');
}

/**
 * Verifies a PayOS webhook signature using the official canonical sorted query-string HMAC-SHA256
 * algorithm and constant-time digest comparison.
 */
export function verifyPayosSignature(
  data: Record<string, unknown> | string,
  signatureHex: string,
  checksumKey: string
): boolean {
  if (!data || !signatureHex || !checksumKey) return false;
  if (!/^[a-f0-9]+$/i.test(signatureHex)) return false;
  const canonical = typeof data === 'string' ? data : canonicalizePayosData(data);
  const expected = crypto.createHmac('sha256', checksumKey).update(canonical).digest('hex');
  try {
    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(signatureHex, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function generatePayosOrderCode(): number {
  const tsPart = Date.now() % 1_000_000_000;
  const randPart = crypto.randomInt(100, 999);
  return tsPart * 1000 + randPart;
}

export const ALLOWED_PAYOS_TRANSITIONS: Record<PayosTxStatus, PayosTxStatus[]> = {
  pending: ['paid', 'cancelled', 'failed'],
  paid: ['refunded'],
  cancelled: [],
  failed: ['pending'],
  refunded: [],
};

export function canTransitionPayosStatus(from: PayosTxStatus, to: PayosTxStatus): boolean {
  return ALLOWED_PAYOS_TRANSITIONS[from]?.includes(to) ?? false;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Hardened RFC 5545 iCalendar (.ics) invite generator with VTIMEZONE, DTSTAMP, and proper escaping.
 */
export function buildAppointmentIcs(apt: {
  id: string;
  summary: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  timezone?: string;
  description?: string;
}): string {
  const tz = apt.timezone || 'Asia/Ho_Chi_Minh';
  const dt = apt.date.replace(/-/g, '');
  const start = `${dt}T${apt.timeSlot.replace(':', '')}00`;
  const end = `${dt}T${apt.endTime.replace(':', '')}00`;
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VIVORA//SmartBooking4//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    `TZID:${tz}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0700',
    'TZOFFSETTO:+0700',
    'TZNAME:ICT',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(apt.id)}@vivora-asia.vercel.app`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=${tz}:${start}`,
    `DTEND;TZID=${tz}:${end}`,
    `SUMMARY:${escapeIcsText(apt.summary)}`,
    `LOCATION:${escapeIcsText(apt.location)}`,
  ];
  if (apt.description) {
    lines.push(`DESCRIPTION:${escapeIcsText(apt.description)}`);
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.join('\r\n');
}

const CreateJournalSchema = z.object({
  hydration: z.string().min(1).max(300),
  routine: z.string().min(1).max(400),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  consentOnDeviceOnly: z.boolean().optional(),
});

const CreateWaitlistSchema = z.object({
  serviceId: z.string().min(1),
  organizationId: z.string().optional(),
  branchId: z.string().optional(),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferredWindow: z.string().min(1).max(40).default('any'),
});

const CreateRfqSchema = z.object({
  organizationId: z.string().min(1),
  itemName: z.string().min(2).max(160),
  qty: z.number().int().min(1).max(100_000),
  targetUnitPriceVnd: z.number().int().min(0).max(500_000_000),
  supplierName: z.string().max(120).optional(),
});

const CreatePaymentLinkSchema = z.object({
  orderId: z.string().min(1),
  amountVnd: z.number().int().min(1_000).max(500_000_000),
});

const EnqueueNotificationSchema = z.object({
  channel: z.enum(['in_app', 'email', 'sms', 'zalo']).default('in_app'),
  templateKey: z.string().min(2).max(80),
  payload: z.record(z.string(), z.unknown()).default({}),
});

export function registerV5Routes(
  app: Express,
  deps: {
    appMode: AppMode;
    supabaseClient: SupabaseClient | null;
    requireAuth: (req: Request, res: Response, next: NextFunction) => void;
    getUserOrgIds: (req: Request, userId: string) => { orgIds: Set<string>; isAdmin: boolean; hasBusiness: boolean };
    repository?: V5Repository;
  }
) {
  const { appMode, supabaseClient, requireAuth, getUserOrgIds } = deps;

  let repo: V5Repository | null = null;
  let repoInitError: string | null = null;
  try {
    repo = deps.repository ?? createV5Repository(appMode, supabaseClient);
  } catch (err) {
    repoInitError = err instanceof Error ? err.message : 'OFFICIAL_DATABASE_REQUIRED';
  }

  function requireRepo(res: Response): V5Repository | null {
    if (!repo) {
      res.status(503).json({ error: repoInitError ?? 'OFFICIAL_DATABASE_REQUIRED' });
      return null;
    }
    return repo;
  }

  // --- Personal Care Skin Journal (Strictly Private Per User, Zero Admin Access) ---
  app.get('/api/mylife/skin-journal', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    try {
      const entries = await activeRepo.listSkinJournal(user.id);
      res.json({
        entries,
        storageMode: activeRepo.driver,
        officialZeroSynthetic: appMode === 'official',
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'JOURNAL_FETCH_FAILED' });
    }
  });

  app.post('/api/mylife/skin-journal', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const parsed = CreateJournalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const now = new Date().toISOString();
    try {
      const entry = await activeRepo.createSkinJournal({
        id: newV5Id('sj'),
        userId: user.id,
        date: parsed.data.date || now.slice(0, 10),
        hydration: parsed.data.hydration.trim(),
        routine: parsed.data.routine.trim(),
        consentOnDeviceOnly: parsed.data.consentOnDeviceOnly ?? false,
        createdAt: now,
      });
      res.status(201).json({ entry });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'JOURNAL_CREATE_FAILED' });
    }
  });

  app.delete('/api/mylife/skin-journal/:id', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    try {
      const deleted = await activeRepo.deleteSkinJournal(user.id, req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'ENTRY_NOT_FOUND' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'JOURNAL_DELETE_FAILED' });
    }
  });

  app.get('/api/mylife/skin-journal/export', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    try {
      const entries = await activeRepo.listSkinJournal(user.id);
      res.json({
        exportedAt: new Date().toISOString(),
        userId: user.id,
        storageMode: activeRepo.driver,
        entries,
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'JOURNAL_EXPORT_FAILED' });
    }
  });

  // --- Smart Booking 4.0 Waitlist ---
  app.get('/api/bookings/waitlist', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    try {
      const waitlist = await activeRepo.listWaitlist(user.id);
      res.json({ waitlist, storageMode: activeRepo.driver });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'WAITLIST_FETCH_FAILED' });
    }
  });

  app.post('/api/bookings/waitlist', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const parsed = CreateWaitlistSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    try {
      const entry = await activeRepo.createWaitlist({
        id: newV5Id('wl'),
        userId: user.id,
        organizationId: parsed.data.organizationId ?? null,
        branchId: parsed.data.branchId ?? null,
        serviceId: parsed.data.serviceId,
        preferredDate: parsed.data.preferredDate,
        preferredWindow: parsed.data.preferredWindow,
        status: 'waiting',
        createdAt: new Date().toISOString(),
      });
      res.status(201).json({ entry });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'WAITLIST_CREATE_FAILED' });
    }
  });

  // --- PayOS Payment Engine (Official Canonical Signature + Atomic State Transitions) ---
  app.post('/api/payments/payos/create-link', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    if (!process.env.PAYOS_CLIENT_ID || !process.env.PAYOS_API_KEY || !process.env.PAYOS_CHECKSUM_KEY) {
      res.status(503).json({ error: 'PAYMENT_PROVIDER_NOT_CONFIGURED' });
      return;
    }
    const parsed = CreatePaymentLinkSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const now = new Date().toISOString();
    const orderCode = generatePayosOrderCode();
    const tx: PayosTransactionRecord = {
      id: newV5Id('pay'),
      idempotencyKey: `create:${orderCode}`,
      orderCode,
      orderId: parsed.data.orderId,
      userId: user.id,
      amountVnd: parsed.data.amountVnd,
      expectedAmountVnd: parsed.data.amountVnd,
      currency: 'VND',
      status: 'pending',
      signatureVerified: false,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await activeRepo.upsertPayosTransaction(tx);
      await activeRepo.appendPaymentAudit({
        id: newV5Id('paud'),
        transactionId: tx.id,
        orderCode,
        eventType: 'link_intent_created',
        fromStatus: null,
        toStatus: 'pending',
        amountVnd: parsed.data.amountVnd,
        actorId: user.id,
        detail: 'Payment intent recorded; live PayOS API checkout call requires merchant activation.',
        createdAt: now,
      });
      res.status(202).json({
        orderCode,
        status: 'pending',
        liveCheckoutEnabled: false,
        message: 'Live PayOS API checkout disabled pending merchant sandbox verification.',
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'PAYMENT_INIT_FAILED' });
    }
  });

  app.get('/api/payments/payos/:orderCode', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const orderCode = Number(req.params.orderCode);
    if (!Number.isSafeInteger(orderCode) || orderCode <= 0) {
      res.status(400).json({ error: 'INVALID_ORDER_CODE' });
      return;
    }
    try {
      const tx = await activeRepo.getPayosByOrderCode(orderCode);
      if (!tx) {
        res.status(404).json({ error: 'PAYMENT_NOT_FOUND' });
        return;
      }
      const authz = getUserOrgIds(req, user.id);
      if (tx.userId && tx.userId !== user.id && !authz.isAdmin) {
        res.status(403).json({ error: 'PAYMENT_OWNERSHIP_DENIED' });
        return;
      }
      res.json({ transaction: tx, storageMode: activeRepo.driver });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'PAYMENT_LOOKUP_FAILED' });
    }
  });

  app.post('/api/payments/payos/webhook', async (req, res) => {
    const checksumKey = process.env.PAYOS_CHECKSUM_KEY;
    if (!checksumKey) {
      res.status(503).json({ error: 'PAYMENT_PROVIDER_NOT_CONFIGURED' });
      return;
    }
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;

    const payloadData = (req.body?.data && typeof req.body.data === 'object')
      ? (req.body.data as Record<string, unknown>)
      : null;
    const signature = typeof req.headers['x-payos-signature'] === 'string'
      ? req.headers['x-payos-signature']
      : typeof req.body?.signature === 'string'
        ? req.body.signature
        : '';

    if (!payloadData || !verifyPayosSignature(payloadData, signature, checksumKey)) {
      res.status(401).json({ error: 'INVALID_WEBHOOK_SIGNATURE' });
      return;
    }

    const orderCode = Number(payloadData.orderCode);
    const amountVnd = Math.round(Number(payloadData.amount ?? 0));
    if (!Number.isSafeInteger(orderCode) || orderCode <= 0 || !Number.isFinite(amountVnd) || amountVnd < 0) {
      res.status(400).json({ error: 'INVALID_WEBHOOK_PAYLOAD' });
      return;
    }

    const rawEventHash = crypto.createHash('sha256').update(canonicalizePayosData(payloadData)).digest('hex');
    const eventKey = `${orderCode}:${String(payloadData.reference ?? rawEventHash.slice(0, 16))}`;
    const now = new Date().toISOString();

    try {
      const isDuplicate = await activeRepo.hasPayosWebhookKey(eventKey);
      if (isDuplicate) {
        res.json({ ok: true, duplicate: true, eventKey });
        return;
      }

      const existing = await activeRepo.getPayosByOrderCode(orderCode);
      if (existing) {
        if (existing.expectedAmountVnd !== amountVnd) {
          await activeRepo.appendPaymentAudit({
            id: newV5Id('paud'),
            transactionId: existing.id,
            orderCode,
            eventType: 'webhook_amount_mismatch',
            fromStatus: existing.status,
            toStatus: existing.status,
            amountVnd,
            actorId: 'payos_webhook',
            detail: `Expected ${existing.expectedAmountVnd} VND, got ${amountVnd} VND.`,
            createdAt: now,
          });
          res.status(400).json({ error: 'PAYMENT_AMOUNT_MISMATCH' });
          return;
        }
        if (!canTransitionPayosStatus(existing.status, 'paid')) {
          res.status(409).json({ error: 'INVALID_PAYMENT_STATE_TRANSITION', from: existing.status, to: 'paid' });
          return;
        }
      }

      const nextTx: PayosTransactionRecord = {
        id: existing?.id ?? newV5Id('pay'),
        idempotencyKey: eventKey,
        orderCode,
        orderId: existing?.orderId ?? null,
        userId: existing?.userId ?? null,
        amountVnd,
        expectedAmountVnd: existing?.expectedAmountVnd ?? amountVnd,
        currency: 'VND',
        status: 'paid',
        signatureVerified: true,
        rawEventHash,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await activeRepo.upsertPayosTransaction(nextTx);
      await activeRepo.appendPaymentAudit({
        id: newV5Id('paud'),
        transactionId: nextTx.id,
        orderCode,
        eventType: 'webhook_verified_paid',
        fromStatus: existing?.status ?? null,
        toStatus: 'paid',
        amountVnd,
        actorId: 'payos_webhook',
        detail: `Verified canonical PayOS HMAC-SHA256 webhook (${eventKey}).`,
        createdAt: now,
      });

      res.json({ ok: true, duplicate: false, eventKey, status: 'paid' });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'WEBHOOK_PROCESSING_FAILED' });
    }
  });

  // --- B2B Supply Network RFQs (Tenant-Scoped & Persistent) ---
  app.get('/api/business/rfqs', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const authz = getUserOrgIds(req, user.id);
    if (!authz.hasBusiness && !authz.isAdmin) {
      res.status(403).json({ error: 'BUSINESS_ACCESS_DENIED' });
      return;
    }
    try {
      const rfqs = await activeRepo.listRfqs(authz.orgIds, authz.isAdmin);
      res.json({ rfqs, storageMode: activeRepo.driver });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'RFQ_FETCH_FAILED' });
    }
  });

  app.post('/api/business/rfqs', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const authz = getUserOrgIds(req, user.id);
    if (!authz.hasBusiness && !authz.isAdmin) {
      res.status(403).json({ error: 'BUSINESS_ACCESS_DENIED' });
      return;
    }
    const parsed = CreateRfqSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    if (!authz.isAdmin && !authz.orgIds.has(parsed.data.organizationId)) {
      res.status(403).json({ error: 'TENANT_ISOLATION_VIOLATION' });
      return;
    }
    try {
      const rfq = await activeRepo.createRfq({
        id: newV5Id('rfq'),
        organizationId: parsed.data.organizationId,
        requesterUserId: user.id,
        itemName: parsed.data.itemName.trim(),
        qty: parsed.data.qty,
        targetUnitPriceVnd: parsed.data.targetUnitPriceVnd,
        supplierName: parsed.data.supplierName?.trim() || null,
        status: 'open',
        createdAt: new Date().toISOString(),
      });
      res.status(201).json({ rfq });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'RFQ_CREATE_FAILED' });
    }
  });

  // --- Notification Outbox (Demo/Build Suppress Real Outbound Delivery) ---
  app.get('/api/notifications/inbox', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    try {
      const items = await activeRepo.listNotifications(user.id);
      res.json({ notifications: items, storageMode: activeRepo.driver });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'NOTIFICATION_FETCH_FAILED' });
    }
  });

  app.post('/api/notifications/enqueue', requireAuth, async (req, res) => {
    const activeRepo = requireRepo(res);
    if (!activeRepo) return;
    const { user } = req as Request & { user: UserProfile };
    const parsed = EnqueueNotificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const isExternalChannel = parsed.data.channel !== 'in_app';
    const status =
      isExternalChannel && appMode !== 'official'
        ? 'suppressed_demo'
        : isExternalChannel
          ? 'queued'
          : 'sent';
    try {
      const item = await activeRepo.enqueueNotification({
        id: newV5Id('ntf'),
        userId: user.id,
        channel: parsed.data.channel,
        templateKey: parsed.data.templateKey,
        payload: parsed.data.payload,
        status,
        attempts: 0,
        createdAt: new Date().toISOString(),
      });
      res.status(201).json({ notification: item });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'NOTIFICATION_ENQUEUE_FAILED' });
    }
  });
}
