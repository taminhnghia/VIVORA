import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppMode } from '../src/shared/types.ts';

export interface SkinJournalEntry {
  id: string;
  userId: string;
  date: string;
  hydration: string;
  routine: string;
  consentOnDeviceOnly?: boolean;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  userId: string;
  organizationId?: string | null;
  branchId?: string | null;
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
  supplierName?: string | null;
  status: 'open' | 'quoted' | 'approved' | 'cancelled';
  createdAt: string;
}

export type PayosTxStatus = 'pending' | 'paid' | 'cancelled' | 'refunded' | 'failed';

export interface PayosTransactionRecord {
  id: string;
  idempotencyKey: string;
  orderCode: number;
  orderId?: string | null;
  userId?: string | null;
  amountVnd: number;
  expectedAmountVnd: number;
  currency: string;
  status: PayosTxStatus;
  signatureVerified: boolean;
  rawEventHash?: string | null;
  checkoutUrl?: string | null;
  refundReason?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentAuditEntry {
  id: string;
  transactionId?: string | null;
  orderCode?: number | null;
  eventType: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  amountVnd?: number | null;
  actorId?: string | null;
  detail: string;
  createdAt: string;
}

export interface NotificationOutboxItem {
  id: string;
  userId: string;
  channel: 'in_app' | 'email' | 'sms' | 'zalo';
  templateKey: string;
  payload: Record<string, unknown>;
  status: 'queued' | 'sent' | 'suppressed_demo' | 'failed' | 'dead_letter';
  attempts: number;
  createdAt: string;
}

export interface V5Repository {
  driver: 'supabase_postgres' | 'sandbox_in_memory';
  listSkinJournal(userId: string): Promise<SkinJournalEntry[]>;
  createSkinJournal(entry: SkinJournalEntry): Promise<SkinJournalEntry>;
  deleteSkinJournal(userId: string, id: string): Promise<boolean>;

  listWaitlist(userId: string): Promise<WaitlistEntry[]>;
  createWaitlist(entry: WaitlistEntry): Promise<WaitlistEntry>;

  listRfqs(orgIds: Set<string>, isAdmin: boolean): Promise<RfqRecord[]>;
  createRfq(rfq: RfqRecord): Promise<RfqRecord>;

  getPayosByOrderCode(orderCode: number): Promise<PayosTransactionRecord | null>;
  hasPayosWebhookKey(idempotencyKey: string): Promise<boolean>;
  upsertPayosTransaction(tx: PayosTransactionRecord): Promise<PayosTransactionRecord>;
  appendPaymentAudit(entry: PaymentAuditEntry): Promise<void>;

  listNotifications(userId: string): Promise<NotificationOutboxItem[]>;
  enqueueNotification(item: NotificationOutboxItem): Promise<NotificationOutboxItem>;
}

/**
 * Durable Supabase PostgreSQL implementation of V5/V6 operational stores.
 * Uses zero process-memory fallback.
 */
export function createSupabaseV5Repository(client: SupabaseClient): V5Repository {
  return {
    driver: 'supabase_postgres',

    async listSkinJournal(userId) {
      const { data, error } = await client
        .from('skin_journal_entries')
        .select('id, user_id, entry_date, hydration_note, routine_summary, consent_on_device_only, created_at')
        .eq('user_id', userId)
        .order('entry_date', { ascending: false })
        .limit(100);
      if (error) throw new Error(`DB_SKIN_JOURNAL_LIST_FAILED:${error.message}`);
      return (data ?? []).map((r) => ({
        id: r.id,
        userId: r.user_id,
        date: r.entry_date,
        hydration: r.hydration_note ?? '',
        routine: r.routine_summary ?? '',
        consentOnDeviceOnly: Boolean(r.consent_on_device_only),
        createdAt: r.created_at,
      }));
    },

    async createSkinJournal(entry) {
      const { error } = await client.from('skin_journal_entries').insert({
        id: entry.id,
        user_id: entry.userId,
        entry_date: entry.date,
        hydration_note: entry.hydration,
        routine_summary: entry.routine,
        consent_on_device_only: Boolean(entry.consentOnDeviceOnly),
        created_at: entry.createdAt,
      });
      if (error) throw new Error(`DB_SKIN_JOURNAL_INSERT_FAILED:${error.message}`);
      return entry;
    },

    async deleteSkinJournal(userId, id) {
      const { data, error } = await client
        .from('skin_journal_entries')
        .delete()
        .eq('user_id', userId)
        .eq('id', id)
        .select('id');
      if (error) throw new Error(`DB_SKIN_JOURNAL_DELETE_FAILED:${error.message}`);
      return Boolean(data && data.length > 0);
    },

    async listWaitlist(userId) {
      const { data, error } = await client
        .from('booking_waitlist')
        .select('id, user_id, organization_id, branch_id, service_id, preferred_date, preferred_window, status, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw new Error(`DB_WAITLIST_LIST_FAILED:${error.message}`);
      return (data ?? []).map((r) => ({
        id: r.id,
        userId: r.user_id,
        organizationId: r.organization_id,
        branchId: r.branch_id,
        serviceId: r.service_id,
        preferredDate: r.preferred_date,
        preferredWindow: r.preferred_window,
        status: r.status,
        createdAt: r.created_at,
      }));
    },

    async createWaitlist(entry) {
      const { error } = await client.from('booking_waitlist').insert({
        id: entry.id,
        user_id: entry.userId,
        organization_id: entry.organizationId ?? null,
        branch_id: entry.branchId ?? null,
        service_id: entry.serviceId,
        preferred_date: entry.preferredDate,
        preferred_window: entry.preferredWindow,
        status: entry.status,
        created_at: entry.createdAt,
      });
      if (error) throw new Error(`DB_WAITLIST_INSERT_FAILED:${error.message}`);
      return entry;
    },

    async listRfqs(orgIds, isAdmin) {
      let query = client
        .from('rfq_requests')
        .select('id, organization_id, requester_user_id, item_name, qty, target_unit_price_vnd, supplier_name, status, created_at')
        .order('created_at', { ascending: false })
        .limit(100);
      if (!isAdmin) {
        const list = Array.from(orgIds);
        if (list.length === 0) return [];
        query = query.in('organization_id', list);
      }
      const { data, error } = await query;
      if (error) throw new Error(`DB_RFQ_LIST_FAILED:${error.message}`);
      return (data ?? []).map((r) => ({
        id: r.id,
        organizationId: r.organization_id,
        requesterUserId: r.requester_user_id,
        itemName: r.item_name,
        qty: r.qty,
        targetUnitPriceVnd: Number(r.target_unit_price_vnd ?? 0),
        supplierName: r.supplier_name,
        status: r.status,
        createdAt: r.created_at,
      }));
    },

    async createRfq(rfq) {
      const { error } = await client.from('rfq_requests').insert({
        id: rfq.id,
        organization_id: rfq.organizationId,
        requester_user_id: rfq.requesterUserId,
        item_name: rfq.itemName,
        qty: rfq.qty,
        target_unit_price_vnd: rfq.targetUnitPriceVnd,
        supplier_name: rfq.supplierName ?? null,
        status: rfq.status,
        created_at: rfq.createdAt,
      });
      if (error) throw new Error(`DB_RFQ_INSERT_FAILED:${error.message}`);
      return rfq;
    },

    async getPayosByOrderCode(orderCode) {
      const { data, error } = await client
        .from('payos_transactions')
        .select('*')
        .eq('order_code', orderCode)
        .maybeSingle();
      if (error) throw new Error(`DB_PAYOS_LOOKUP_FAILED:${error.message}`);
      if (!data) return null;
      return {
        id: data.id,
        idempotencyKey: data.idempotency_key,
        orderCode: Number(data.order_code),
        orderId: data.order_id,
        userId: data.user_id,
        amountVnd: Number(data.amount_vnd),
        expectedAmountVnd: Number(data.expected_amount_vnd ?? data.amount_vnd),
        currency: data.currency,
        status: data.status,
        signatureVerified: Boolean(data.signature_verified),
        rawEventHash: data.raw_event_hash,
        checkoutUrl: data.checkout_url,
        refundReason: data.refund_reason,
        refundedAt: data.refunded_at,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    },

    async hasPayosWebhookKey(idempotencyKey) {
      const { data, error } = await client
        .from('payos_transactions')
        .select('id')
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();
      if (error) throw new Error(`DB_PAYOS_IDEM_FAILED:${error.message}`);
      return Boolean(data);
    },

    async upsertPayosTransaction(tx) {
      const { error } = await client.from('payos_transactions').upsert(
        {
          id: tx.id,
          idempotency_key: tx.idempotencyKey,
          order_code: tx.orderCode,
          order_id: tx.orderId ?? null,
          user_id: tx.userId ?? null,
          amount_vnd: tx.amountVnd,
          expected_amount_vnd: tx.expectedAmountVnd,
          currency: tx.currency,
          status: tx.status,
          signature_verified: tx.signatureVerified,
          raw_event_hash: tx.rawEventHash ?? null,
          checkout_url: tx.checkoutUrl ?? null,
          refund_reason: tx.refundReason ?? null,
          refunded_at: tx.refundedAt ?? null,
          updated_at: tx.updatedAt,
        },
        { onConflict: 'order_code' }
      );
      if (error) throw new Error(`DB_PAYOS_UPSERT_FAILED:${error.message}`);
      return tx;
    },

    async appendPaymentAudit(entry) {
      const { error } = await client.from('payment_audit_logs').insert({
        id: entry.id,
        transaction_id: entry.transactionId ?? null,
        order_code: entry.orderCode ?? null,
        event_type: entry.eventType,
        from_status: entry.fromStatus ?? null,
        to_status: entry.toStatus ?? null,
        amount_vnd: entry.amountVnd ?? null,
        actor_id: entry.actorId ?? null,
        detail: entry.detail,
        created_at: entry.createdAt,
      });
      if (error) throw new Error(`DB_PAYOS_AUDIT_FAILED:${error.message}`);
    },

    async listNotifications(userId) {
      const { data, error } = await client
        .from('notification_outbox')
        .select('id, user_id, channel, template_key, payload, status, attempts, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw new Error(`DB_NOTIFICATION_LIST_FAILED:${error.message}`);
      return (data ?? []).map((r) => ({
        id: r.id,
        userId: r.user_id,
        channel: r.channel,
        templateKey: r.template_key,
        payload: r.payload ?? {},
        status: r.status,
        attempts: Number(r.attempts ?? 0),
        createdAt: r.created_at,
      }));
    },

    async enqueueNotification(item) {
      const { error } = await client.from('notification_outbox').insert({
        id: item.id,
        user_id: item.userId,
        channel: item.channel,
        template_key: item.templateKey,
        payload: item.payload,
        status: item.status,
        attempts: item.attempts,
        created_at: item.createdAt,
        updated_at: item.createdAt,
      });
      if (error) throw new Error(`DB_NOTIFICATION_INSERT_FAILED:${error.message}`);
      return item;
    },
  };
}

/**
 * Isolated sandbox repository strictly for Build/Demo modes when Supabase is not attached.
 * NEVER permitted in Official mode.
 */
export function createSandboxV5Repository(): V5Repository {
  const skinJournal = new Map<string, SkinJournalEntry[]>();
  const waitlist: WaitlistEntry[] = [];
  const rfqs: RfqRecord[] = [];
  const payosByOrderCode = new Map<number, PayosTransactionRecord>();
  const payosIdemKeys = new Set<string>();
  const paymentAudits: PaymentAuditEntry[] = [];
  const notifications: NotificationOutboxItem[] = [];

  return {
    driver: 'sandbox_in_memory',

    async listSkinJournal(userId) {
      return [...(skinJournal.get(userId) ?? [])];
    },
    async createSkinJournal(entry) {
      const list = skinJournal.get(entry.userId) ?? [];
      list.unshift(entry);
      skinJournal.set(entry.userId, list);
      return entry;
    },
    async deleteSkinJournal(userId, id) {
      const list = skinJournal.get(userId) ?? [];
      const next = list.filter((e) => e.id !== id);
      if (next.length === list.length) return false;
      skinJournal.set(userId, next);
      return true;
    },

    async listWaitlist(userId) {
      return waitlist.filter((w) => w.userId === userId);
    },
    async createWaitlist(entry) {
      waitlist.unshift(entry);
      return entry;
    },

    async listRfqs(orgIds, isAdmin) {
      return isAdmin ? [...rfqs] : rfqs.filter((r) => orgIds.has(r.organizationId));
    },
    async createRfq(rfq) {
      rfqs.unshift(rfq);
      return rfq;
    },

    async getPayosByOrderCode(orderCode) {
      return payosByOrderCode.get(orderCode) ?? null;
    },
    async hasPayosWebhookKey(idempotencyKey) {
      return payosIdemKeys.has(idempotencyKey);
    },
    async upsertPayosTransaction(tx) {
      payosByOrderCode.set(tx.orderCode, { ...tx });
      payosIdemKeys.add(tx.idempotencyKey);
      return tx;
    },
    async appendPaymentAudit(entry) {
      paymentAudits.unshift({ ...entry });
    },

    async listNotifications(userId) {
      return notifications.filter((n) => n.userId === userId);
    },
    async enqueueNotification(item) {
      notifications.unshift({ ...item });
      return item;
    },
  };
}

/**
 * Resolves the active V5/V6 repository with strict fail-closed Official semantics.
 */
export function createV5Repository(appMode: AppMode, client: SupabaseClient | null): V5Repository {
  if (client) {
    return createSupabaseV5Repository(client);
  }
  if (appMode === 'official') {
    throw new Error('OFFICIAL_DATABASE_REQUIRED');
  }
  return createSandboxV5Repository();
}

export function newV5Id(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
}
