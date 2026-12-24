import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { AppMode, UserProfile } from '../src/shared/types.ts';

export interface SkinJournalEntry {
  id: string;
  userId: string;
  date: string;
  hydration: string;
  routine: string;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  userId: string;
  serviceId: string;
  preferredDate: string;
  preferredWindow: string;
  status: 'waiting' | 'notified' | 'converted' | 'cancelled';
  createdAt: string;
}

export interface RfqRecord {
  id: string;
  organizationId: string;
  requesterUserId: string;
  itemName: string;
  qty: number;
  targetUnitPriceVnd: number;
  status: 'open' | 'quoted' | 'approved' | 'cancelled';
  createdAt: string;
}

const skinJournalStore = new Map<string, SkinJournalEntry[]>();
const waitlistStore: WaitlistEntry[] = [];
const rfqStore: RfqRecord[] = [];
const processedPayosWebhooks = new Set<string>();

/**
 * Verifies a PayOS webhook signature using HMAC-SHA256 in constant time.
 */
export function verifyPayosSignature(payloadString: string, signatureHex: string, checksumKey: string): boolean {
  if (!payloadString || !signatureHex || !checksumKey) return false;
  const expected = crypto.createHmac('sha256', checksumKey).update(payloadString).digest('hex');
  try {
    const a = Buffer.from(expected, 'hex');
    const b = Buffer.from(signatureHex, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/**
 * Generates an RFC 5545 iCalendar (.ics) invite for confirmed bookings.
 */
export function buildAppointmentIcs(apt: {
  id: string;
  summary: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
}): string {
  const dt = apt.date.replace(/-/g, '');
  const start = `${dt}T${apt.timeSlot.replace(':', '')}00`;
  const end = `${dt}T${apt.endTime.replace(':', '')}00`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VIVORA//SmartBooking3//EN',
    'BEGIN:VEVENT',
    `UID:${apt.id}@vivora-asia.vercel.app`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${apt.summary.replace(/\r?\n/g, ' ')}`,
    `LOCATION:${apt.location.replace(/\r?\n/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

const CreateJournalSchema = z.object({
  hydration: z.string().min(1).max(300),
  routine: z.string().min(1).max(400),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const CreateWaitlistSchema = z.object({
  serviceId: z.string().min(1),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferredWindow: z.string().min(1).max(40).default('any'),
});

const CreateRfqSchema = z.object({
  organizationId: z.string().min(1),
  itemName: z.string().min(2).max(160),
  qty: z.number().int().min(1).max(100_000),
  targetUnitPriceVnd: z.number().int().min(0).max(500_000_000),
});

export function registerV5Routes(
  app: Express,
  deps: {
    appMode: AppMode;
    requireAuth: (req: Request, res: Response, next: NextFunction) => void;
    getUserOrgIds: (req: Request, userId: string) => { orgIds: Set<string>; isAdmin: boolean; hasBusiness: boolean };
  }
) {
  const { appMode, requireAuth, getUserOrgIds } = deps;

  // --- Personal Care Skin Journal (Strictly Private Per User, Zero Admin Access) ---
  app.get('/api/mylife/skin-journal', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const entries = skinJournalStore.get(user.id) ?? [];
    res.json({
      entries,
      storageMode: 'server_private_session',
      officialZeroSynthetic: appMode === 'official',
    });
  });

  app.post('/api/mylife/skin-journal', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const parsed = CreateJournalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const now = new Date().toISOString();
    const entry: SkinJournalEntry = {
      id: `sj_${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      date: parsed.data.date || now.slice(0, 10),
      hydration: parsed.data.hydration.trim(),
      routine: parsed.data.routine.trim(),
      createdAt: now,
    };
    const list = skinJournalStore.get(user.id) ?? [];
    list.unshift(entry);
    skinJournalStore.set(user.id, list);
    res.status(201).json({ entry });
  });

  app.delete('/api/mylife/skin-journal/:id', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const list = skinJournalStore.get(user.id) ?? [];
    const next = list.filter((e) => e.id !== req.params.id);
    if (next.length === list.length) {
      res.status(404).json({ error: 'ENTRY_NOT_FOUND' });
      return;
    }
    skinJournalStore.set(user.id, next);
    res.json({ ok: true });
  });

  app.get('/api/mylife/skin-journal/export', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const entries = skinJournalStore.get(user.id) ?? [];
    res.json({
      exportedAt: new Date().toISOString(),
      userId: user.id,
      entries,
    });
  });

  // --- Smart Booking 3.0 Waitlist ---
  app.get('/api/bookings/waitlist', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    res.json({ waitlist: waitlistStore.filter((w) => w.userId === user.id) });
  });

  app.post('/api/bookings/waitlist', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const parsed = CreateWaitlistSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const entry: WaitlistEntry = {
      id: `wl_${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      serviceId: parsed.data.serviceId,
      preferredDate: parsed.data.preferredDate,
      preferredWindow: parsed.data.preferredWindow,
      status: 'waiting',
      createdAt: new Date().toISOString(),
    };
    waitlistStore.unshift(entry);
    res.status(201).json({ entry });
  });

  // --- PayOS Webhook Verification Adapter (Fails Closed When Unconfigured) ---
  app.post('/api/payments/payos/webhook', (req, res) => {
    const checksumKey = process.env.PAYOS_CHECKSUM_KEY;
    if (!checksumKey) {
      res.status(503).json({ error: 'PAYMENT_PROVIDER_NOT_CONFIGURED' });
      return;
    }
    const signature = typeof req.headers['x-payos-signature'] === 'string'
      ? req.headers['x-payos-signature']
      : typeof req.body?.signature === 'string'
        ? req.body.signature
        : '';
    const canonical = JSON.stringify(req.body?.data ?? {});
    if (!verifyPayosSignature(canonical, signature, checksumKey)) {
      res.status(401).json({ error: 'INVALID_WEBHOOK_SIGNATURE' });
      return;
    }
    const eventKey = `${req.body?.data?.orderCode ?? 'unknown'}:${req.body?.data?.reference ?? signature.slice(0, 12)}`;
    if (processedPayosWebhooks.has(eventKey)) {
      res.json({ ok: true, duplicate: true });
      return;
    }
    processedPayosWebhooks.add(eventKey);
    res.json({ ok: true, duplicate: false, eventKey });
  });

  // --- B2B Supply Network RFQs (Tenant-Scoped) ---
  app.get('/api/business/rfqs', requireAuth, (req, res) => {
    const { user } = req as Request & { user: UserProfile };
    const authz = getUserOrgIds(req, user.id);
    if (!authz.hasBusiness && !authz.isAdmin) {
      res.status(403).json({ error: 'BUSINESS_ACCESS_DENIED' });
      return;
    }
    const rfqs = authz.isAdmin
      ? rfqStore
      : rfqStore.filter((r) => authz.orgIds.has(r.organizationId));
    res.json({ rfqs });
  });

  app.post('/api/business/rfqs', requireAuth, (req, res) => {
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
    const rfq: RfqRecord = {
      id: `rfq_${crypto.randomUUID().slice(0, 8)}`,
      organizationId: parsed.data.organizationId,
      requesterUserId: user.id,
      itemName: parsed.data.itemName.trim(),
      qty: parsed.data.qty,
      targetUnitPriceVnd: parsed.data.targetUnitPriceVnd,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    rfqStore.unshift(rfq);
    res.status(201).json({ rfq });
  });
}
