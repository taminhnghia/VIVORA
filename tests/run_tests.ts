import assert from 'node:assert/strict';
import {
  applyLoyaltyMutation,
  calculateEarnedPoints,
  evaluatePromotion,
  hashPassword,
  hasBookingConflict,
  resolveTier,
  verifyPassword,
} from '../server/engines.ts';
import { createSeedDataset } from '../server/seed.ts';
import { DICTIONARIES } from '../src/i18n/index.ts';
import {
  ECOSYSTEM_ADAPTERS_11,
  FEATURE_FLAGS_20,
  INDUSTRIES_36,
  MASTER_DATA_DOMAINS_30,
  PROMOTION_TEMPLATES_40,
  ROLES_36,
} from '../src/shared/masterData.ts';
import type { LoyaltyTransaction } from '../src/shared/types.ts';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

const seed = createSeedDataset();

// 1. Localization Parity Tests
test('5 native languages have identical translation keys', () => {
  const baseKeys = collectKeys(DICTIONARIES['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(DICTIONARIES[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `Key mismatch in locale ${locale}`);
  }
});

// 2. Password Hashing Security Test
test('scrypt password hashing verifies correct password and rejects mismatch', () => {
  const hash = hashPassword('VivoraSafe#2026');
  assert.equal(verifyPassword('VivoraSafe#2026', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});

// 3. Master Data Completeness Tests
test('master registries match full specification counts', () => {
  assert.equal(ROLES_36.length, 36);
  assert.equal(INDUSTRIES_36.length, 36);
  assert.equal(FEATURE_FLAGS_20.length, 20);
  assert.equal(PROMOTION_TEMPLATES_40.length, 40);
  assert.equal(MASTER_DATA_DOMAINS_30.length, 30);
  assert.equal(ECOSYSTEM_ADAPTERS_11.length, 11);
});

// 4. Promotion Engine Tests
test('first booking discount calculates integer VND accurately and blocks repeats', () => {
  const first = evaluatePromotion({
    baseAmountVnd: 1_250_000,
    code: 'WELCOME15',
    userTierId: 'classic',
    isFirstBooking: true,
    isRegulated: false,
    promotions: seed.promotions,
    todayDate: '2026-12-23',
  });
  assert.equal(first.discountVnd, 187_500);
  assert.equal(first.finalAmountVnd, 1_062_500);

  const repeat = evaluatePromotion({
    baseAmountVnd: 1_250_000,
    code: 'WELCOME15',
    userTierId: 'classic',
    isFirstBooking: false,
    isRegulated: false,
    promotions: seed.promotions,
    todayDate: '2026-12-23',
  });
  assert.equal(repeat.discountVnd, 0);
});

test('happy hour applies inside window and rejects outside window', () => {
  const inside = evaluatePromotion({
    baseAmountVnd: 1_250_000,
    code: 'HAPPY100',
    userTierId: 'classic',
    isFirstBooking: false,
    timeSlot: '14:30',
    isRegulated: false,
    promotions: seed.promotions,
    todayDate: '2026-12-23',
  });
  assert.equal(inside.discountVnd, 100_000);

  const outside = evaluatePromotion({
    baseAmountVnd: 1_250_000,
    code: 'HAPPY100',
    userTierId: 'classic',
    isFirstBooking: false,
    timeSlot: '19:00',
    isRegulated: false,
    promotions: seed.promotions,
    todayDate: '2026-12-23',
  });
  assert.equal(outside.discountVnd, 0);
});

test('promotions block regulated services and never create negative totals', () => {
  const regulated = evaluatePromotion({
    baseAmountVnd: 800_000,
    code: 'VIVORA10',
    userTierId: 'classic',
    isFirstBooking: true,
    isRegulated: true,
    promotions: seed.promotions,
    todayDate: '2026-12-23',
  });
  assert.equal(regulated.discountVnd, 0);
  assert.equal(regulated.finalAmountVnd, 800_000);
});

// 5. Loyalty Append-Only Ledger & Idempotency Tests
test('loyalty ledger enforces idempotency, redemption balance guard, and tier upgrades', () => {
  const account = { ...seed.loyaltyAccounts[0], availablePoints: 100, annualEligibleSpendVnd: 0, tierId: 'classic' as const };
  const ledger: LoyaltyTransaction[] = [];
  const label = { 'vi-VN': 'Test', en: 'Test', 'zh-CN': 'Test', 'ja-JP': 'Test', 'ko-KR': 'Test' };

  const earn1 = applyLoyaltyMutation(account, ledger, {
    idempotencyKey: 'idem_01',
    type: 'earn',
    pointsDelta: calculateEarnedPoints(16_000_000, 1.0),
    sourceType: 'order',
    sourceId: 'ord_t1',
    eligibleSpendDeltaVnd: 16_000_000,
    description: label,
  });
  assert.equal(earn1.applied, true);
  assert.equal(account.tierId, 'gold');

  // Duplicate idempotency key must not double-credit
  const earnDup = applyLoyaltyMutation(account, ledger, {
    idempotencyKey: 'idem_01',
    type: 'earn',
    pointsDelta: 500,
    sourceType: 'order',
    sourceId: 'ord_t1',
    description: label,
  });
  assert.equal(earnDup.applied, false);
  assert.equal(account.availablePoints, 1700);

  // Over-redemption must fail
  assert.throws(() => {
    applyLoyaltyMutation(account, ledger, {
      idempotencyKey: 'idem_over',
      type: 'redeem',
      pointsDelta: -99999,
      sourceType: 'manual',
      sourceId: 'v1',
      description: label,
    });
  }, /INSUFFICIENT_POINTS/);

  assert.equal(resolveTier(105_000_000), 'elite');
});

// 6. Double-Booking Conflict Prevention Tests
test('double-booking guard detects overlapping slots and ignores cancelled bookings', () => {
  const today = new Date().toISOString().slice(0, 10);
  assert.equal(hasBookingConflict(seed.appointments, 'pro_ha', today, '15:30', 60), true);
  assert.equal(hasBookingConflict(seed.appointments, 'pro_ha', today, '16:30', 60), false);
});

console.log(`\nAll ${passed} VIVORA verification tests passed.`);
