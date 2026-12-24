import crypto from 'node:crypto';
import { MEMBERSHIP_TIERS } from '../src/shared/masterData.ts';
import type {
  Appointment,
  Locale,
  LoyaltyAccount,
  LoyaltyTransaction,
  MembershipTierId,
  PromotionCampaign,
} from '../src/shared/types.ts';

// --- Password Hashing (scrypt + constant-time verify) ---
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// --- Membership Tier Qualification ---
export function resolveTier(annualEligibleSpendVnd: number): MembershipTierId {
  let matched: MembershipTierId = 'classic';
  for (const tier of MEMBERSHIP_TIERS) {
    if (annualEligibleSpendVnd >= tier.minAnnualSpendVnd) {
      matched = tier.id;
    }
  }
  return matched;
}

export function getTierDef(tierId: MembershipTierId) {
  return MEMBERSHIP_TIERS.find((t) => t.id === tierId) ?? MEMBERSHIP_TIERS[0];
}

// --- Integer VND Promotion Engine ---
export interface PromoEvalInput {
  baseAmountVnd: number;
  code?: string;
  userTierId: MembershipTierId;
  isFirstBooking: boolean;
  timeSlot?: string; // HH:mm
  isRegulated: boolean;
  promotions: PromotionCampaign[];
  todayDate: string; // YYYY-MM-DD
}

export interface PromoEvalResult {
  baseAmountVnd: number;
  discountVnd: number;
  finalAmountVnd: number;
  appliedPromo?: PromotionCampaign;
  appliedCode?: string;
  pointsMultiplier: number;
  reason: string;
}

export function evaluatePromotion(input: PromoEvalInput): PromoEvalResult {
  const base = Math.max(0, Math.round(input.baseAmountVnd));
  const tierDef = getTierDef(input.userTierId);
  let bestDiscount = 0;
  let appliedPromo: PromotionCampaign | undefined;
  let pointsMultiplier = tierDef.multiplier;
  let reason = 'base_price';

  // Automatic membership discount floor
  const memberDiscount = Math.floor((base * tierDef.discountPercent) / 100);
  if (memberDiscount > 0) {
    bestDiscount = memberDiscount;
    reason = `membership_${tierDef.id}`;
  }

  const normalizedCode = input.code?.trim().toUpperCase();

  const candidates = input.promotions
    .filter((p) => p.active && (!p.regulatedBlocked || !input.isRegulated))
    .filter((p) => p.usedCount < p.usageLimit)
    .filter((p) => p.spentBudgetVnd < p.budgetVnd)
    .filter((p) => input.todayDate >= p.startDate && input.todayDate <= p.endDate)
    .filter((p) => base >= p.minTransactionVnd)
    .filter((p) => !p.eligibleTierIds || p.eligibleTierIds.length === 0 || p.eligibleTierIds.includes(input.userTierId))
    .sort((a, b) => b.priority - a.priority);

  for (const promo of candidates) {
    if (normalizedCode) {
      if (promo.code.toUpperCase() !== normalizedCode) continue;
    } else {
      // Auto-eligible only for non-code campaigns like first_booking or happy_hour
      if (promo.ruleType === 'voucher_code' || promo.ruleType === 'percentage' || promo.ruleType === 'fixed_amount') {
        continue;
      }
    }

    if (promo.ruleType === 'first_booking' && !input.isFirstBooking) {
      if (normalizedCode) reason = 'not_first_booking';
      continue;
    }

    if (promo.ruleType === 'happy_hour') {
      if (!input.timeSlot || !promo.happyHourStart || !promo.happyHourEnd) continue;
      if (input.timeSlot < promo.happyHourStart || input.timeSlot > promo.happyHourEnd) {
        if (normalizedCode) reason = 'outside_happy_hour';
        continue;
      }
    }

    if (promo.ruleType === 'points_multiplier' && promo.pointsMultiplier) {
      pointsMultiplier = Math.max(pointsMultiplier, promo.pointsMultiplier);
      appliedPromo = promo;
      reason = `points_multiplier_${promo.code}`;
      break;
    }

    let candidateDiscount = 0;
    if (promo.discountPercent && promo.discountPercent > 0) {
      candidateDiscount = Math.floor((base * promo.discountPercent) / 100);
    } else if (promo.discountAmountVnd && promo.discountAmountVnd > 0) {
      candidateDiscount = Math.round(promo.discountAmountVnd);
    }

    if (promo.maxDiscountVnd && promo.maxDiscountVnd > 0) {
      candidateDiscount = Math.min(candidateDiscount, Math.round(promo.maxDiscountVnd));
    }

    const remainingBudget = Math.max(0, promo.budgetVnd - promo.spentBudgetVnd);
    candidateDiscount = Math.min(candidateDiscount, remainingBudget, base);

    if (promo.stackable && appliedPromo === undefined && memberDiscount > 0) {
      const combined = Math.min(base, memberDiscount + candidateDiscount);
      if (combined >= bestDiscount) {
        bestDiscount = combined;
        appliedPromo = promo;
        reason = `stacked_${promo.code}`;
      }
    } else if (candidateDiscount >= bestDiscount) {
      bestDiscount = candidateDiscount;
      appliedPromo = promo;
      reason = `applied_${promo.code}`;
    }

    if (normalizedCode && promo.code.toUpperCase() === normalizedCode) {
      break;
    }
  }

  if (normalizedCode && !appliedPromo && reason === 'base_price') {
    reason = 'code_ineligible_or_not_found';
  }

  const finalDiscount = Math.min(base, Math.max(0, Math.round(bestDiscount)));
  return {
    baseAmountVnd: base,
    discountVnd: finalDiscount,
    finalAmountVnd: Math.max(0, base - finalDiscount),
    appliedPromo,
    appliedCode: appliedPromo?.code,
    pointsMultiplier,
    reason,
  };
}

// --- Append-only Loyalty Ledger Engine (with Idempotency) ---
export function calculateEarnedPoints(eligibleSpendVnd: number, multiplier: number): number {
  const basePoints = Math.floor(Math.max(0, eligibleSpendVnd) / 10_000); // 1 VP per 10,000 VND
  return Math.max(0, Math.floor(basePoints * multiplier));
}

export function applyLoyaltyMutation(
  account: LoyaltyAccount,
  ledger: LoyaltyTransaction[],
  params: {
    idempotencyKey: string;
    type: LoyaltyTransaction['type'];
    pointsDelta: number;
    sourceType: LoyaltyTransaction['sourceType'];
    sourceId: string;
    description: Record<Locale, string>;
    eligibleSpendDeltaVnd?: number;
  }
): { applied: boolean; transaction: LoyaltyTransaction } {
  const existing = ledger.find(
    (tx) => tx.userId === account.userId && tx.idempotencyKey === params.idempotencyKey
  );
  if (existing) {
    return { applied: false, transaction: existing };
  }

  const nextBalance = account.availablePoints + Math.round(params.pointsDelta);
  if (nextBalance < 0) {
    throw new Error('INSUFFICIENT_POINTS');
  }

  account.availablePoints = nextBalance;
  if (params.pointsDelta > 0 && params.type === 'earn') {
    account.lifetimeEarned += Math.round(params.pointsDelta);
  }
  if (params.eligibleSpendDeltaVnd) {
    account.annualEligibleSpendVnd = Math.max(
      0,
      account.annualEligibleSpendVnd + Math.round(params.eligibleSpendDeltaVnd)
    );
    account.tierId = resolveTier(account.annualEligibleSpendVnd);
  }
  account.updatedAt = new Date().toISOString();

  const tx: LoyaltyTransaction = {
    id: `ltx_${crypto.randomUUID().slice(0, 8)}`,
    userId: account.userId,
    idempotencyKey: params.idempotencyKey,
    type: params.type,
    pointsDelta: Math.round(params.pointsDelta),
    balanceAfter: account.availablePoints,
    sourceType: params.sourceType,
    sourceId: params.sourceId,
    description: params.description,
    createdAt: account.updatedAt,
  };
  ledger.unshift(tx);
  return { applied: true, transaction: tx };
}

// --- Double-Booking Time Overlap Check ---
export function addMinutesToTime(time: string, minutes: number): string {
  const [hStr, mStr] = time.split(':');
  const total = Number(hStr) * 60 + Number(mStr) + minutes;
  const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function hasBookingConflict(
  appointments: Appointment[],
  professionalId: string,
  date: string,
  startTime: string,
  durationMinutes: number,
  excludeAppointmentId?: string
): boolean {
  const newEnd = addMinutesToTime(startTime, durationMinutes);
  return appointments.some((apt) => {
    if (apt.id === excludeAppointmentId) return false;
    if (apt.status === 'cancelled' || apt.status === 'refunded' || apt.status === 'no_show') {
      return false;
    }
    if (apt.professionalId !== professionalId || apt.date !== date) return false;
    return startTime < apt.endTime && newEnd > apt.timeSlot;
  });
}

// --- Smart Booking 4.0 True Time-Range & Resource Conflict Engine ---
export interface BookingHoldRecord {
  id: string;
  professionalId: string;
  roomId?: string | null;
  equipmentId?: string | null;
  startsAtIso: string;
  endsAtIso: string;
  expiresAtIso: string;
  status: 'held' | 'converted' | 'released' | 'expired';
}

export function toEpochRange(
  date: string,
  startTime: string,
  durationMinutes: number,
  tzOffset = '+07:00'
): { startMs: number; endMs: number } {
  const startMs = Date.parse(`${date}T${startTime}:00${tzOffset}`);
  if (!Number.isFinite(startMs)) {
    throw new Error('INVALID_BOOKING_TIMESTAMP');
  }
  return { startMs, endMs: startMs + Math.max(1, durationMinutes) * 60_000 };
}

export function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function hasBookingConflictV4(params: {
  appointments: (Appointment & { roomId?: string | null; equipmentId?: string | null })[];
  holds?: BookingHoldRecord[];
  professionalId: string;
  roomId?: string | null;
  equipmentId?: string | null;
  date: string;
  startTime: string;
  durationMinutes: number;
  tzOffset?: string;
  nowMs?: number;
  excludeAppointmentId?: string;
}): { conflict: boolean; reason: 'none' | 'staff_overlap' | 'room_overlap' | 'equipment_overlap' | 'hold_overlap' } {
  const tzOffset = params.tzOffset ?? '+07:00';
  const nowMs = params.nowMs ?? Date.now();
  const { startMs, endMs } = toEpochRange(params.date, params.startTime, params.durationMinutes, tzOffset);

  for (const apt of params.appointments) {
    if (apt.id === params.excludeAppointmentId) continue;
    if (apt.status === 'cancelled' || apt.status === 'refunded' || apt.status === 'no_show') continue;
    const aptStart = Date.parse(`${apt.date}T${apt.timeSlot}:00${tzOffset}`);
    const aptEnd = Date.parse(`${apt.date}T${apt.endTime}:00${tzOffset}`);
    if (!Number.isFinite(aptStart) || !Number.isFinite(aptEnd)) continue;
    if (!rangesOverlap(startMs, endMs, aptStart, aptEnd)) continue;
    if (apt.professionalId === params.professionalId) {
      return { conflict: true, reason: 'staff_overlap' };
    }
    if (params.roomId && apt.roomId && apt.roomId === params.roomId) {
      return { conflict: true, reason: 'room_overlap' };
    }
    if (params.equipmentId && apt.equipmentId && apt.equipmentId === params.equipmentId) {
      return { conflict: true, reason: 'equipment_overlap' };
    }
  }

  for (const hold of params.holds ?? []) {
    if (hold.status !== 'held') continue;
    const expiresMs = Date.parse(hold.expiresAtIso);
    if (!Number.isFinite(expiresMs) || expiresMs <= nowMs) continue;
    const hStart = Date.parse(hold.startsAtIso);
    const hEnd = Date.parse(hold.endsAtIso);
    if (!Number.isFinite(hStart) || !Number.isFinite(hEnd)) continue;
    if (!rangesOverlap(startMs, endMs, hStart, hEnd)) continue;
    const sameResource =
      hold.professionalId === params.professionalId ||
      Boolean(params.roomId && hold.roomId && hold.roomId === params.roomId) ||
      Boolean(params.equipmentId && hold.equipmentId && hold.equipmentId === params.equipmentId);
    if (sameResource) {
      return { conflict: true, reason: 'hold_overlap' };
    }
  }

  return { conflict: false, reason: 'none' };
}

// --- Rate Limiter ---
const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (buckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxRequests) {
    buckets.set(key, list);
    return false;
  }
  list.push(now);
  buckets.set(key, list);
  return true;
}

// --- Smart Booking V2.0 Real Availability Engine ---
export interface AvailabilityCheckResult {
  availableToday: boolean;
  openSlots: string[];
  reason: 'open' | 'regulated_locked' | 'branch_closed' | 'no_staff_schedule' | 'fully_booked';
}

export function computeRealAvailableSlots(params: {
  service: { id: string; organizationId: string; branchId: string; durationMinutes: number; regulated: boolean };
  branches: { id: string; openTime: string; closeTime: string; status: string }[];
  professionals: { id: string; branchId: string; availableSlots: string[] }[];
  appointments: Appointment[];
  date: string;
}): AvailabilityCheckResult {
  if (params.service.regulated) {
    return { availableToday: false, openSlots: [], reason: 'regulated_locked' };
  }
  const branch = params.branches.find((b) => b.id === params.service.branchId);
  if (!branch || branch.status !== 'active') {
    return { availableToday: false, openSlots: [], reason: 'branch_closed' };
  }
  const pros = params.professionals.filter((p) => p.branchId === branch.id);
  if (pros.length === 0) {
    return { availableToday: false, openSlots: [], reason: 'no_staff_schedule' };
  }

  const slotSet = new Set<string>();
  for (const pro of pros) {
    for (const slot of pro.availableSlots) {
      const slotEnd = addMinutesToTime(slot, params.service.durationMinutes);
      if (slot < branch.openTime || slotEnd > branch.closeTime) continue;
      if (!hasBookingConflict(params.appointments, pro.id, params.date, slot, params.service.durationMinutes)) {
        slotSet.add(slot);
      }
    }
  }
  const openSlots = Array.from(slotSet).sort();
  return {
    availableToday: openSlots.length > 0,
    openSlots,
    reason: openSlots.length > 0 ? 'open' : 'fully_booked',
  };
}

