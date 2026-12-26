import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  applyLoyaltyMutation,
  calculateEarnedPoints,
  calculateRefundPolicyVnd,
  computeRealAvailableSlots,
  evaluateBookingV5,
  evaluatePromotion,
  expandRecurringDates,
  hashPassword,
  hasBookingConflict,
  hasBookingConflictV4,
  resolveTier,
  verifyPassword,
} from '../server/engines.ts';
import { getIntegrationReadinessList } from '../server/integrationReadiness.ts';
import QRCode from 'qrcode';
import { createSeedDataset, DEMO_USERS } from '../server/seed.ts';
import {
  clearSimulationScope,
  getSimulationOutbox,
  getSimulationState,
  runAdapterSimulation,
  setAdapterScenario,
  SIMULATION_ADAPTERS_12,
} from '../server/simulationAdapters.ts';
import {
  capturePolicySnapshot,
  CONFIG_DOMAINS_35,
  getFullConfigState,
  getRuntimeConfig,
  publishDraftConfig,
  resetRuntimeConfig,
  restoreConfigRevision,
  updateDomainConfig,
  updateRuntimeConfig,
} from '../server/configCenter.ts';
import {
  ALL_SCENARIO_IDS,
  clearWorkflowRuns,
  executeWorkflowScenario,
  getWorkflowRuns,
} from '../server/workflowEngine.ts';
import { searchCatalog } from '../server/searchEngine.ts';
import { DICTIONARIES } from '../src/i18n/index.ts';
import { V72_STRINGS } from '../src/i18n/v72Strings.ts';
import { MAIN_CATEGORIES_8, normalizeSearchText } from '../src/shared/categories.ts';
import { ADMIN_NAV_7, BUSINESS_NAV_5, MOBILE_NAV_5, MODULE_DIRECTORY, TRAINING_NAV_5 } from '../src/shared/navigation.ts';
import {
  buildPublicCredentialView,
  createCredentialRecord,
  evaluateTuitionPromotion,
  gradeQuizAttempt,
  summarizeEducationFinance,
  validateCredentialIssuance,
} from '../server/educationEngines.ts';
import {
  ENV_POLICY_MATRIX,
  evaluateFeatureControl,
  FEATURE_CONTROL_REGISTRY,
} from '../server/featureControl.ts';
import {
  cancelUltraBatchJob,
  createOfficialEmptyDataset,
  createUltraBatchPlan,
  DATASET_PRESETS,
  generateSyntheticDataset,
} from '../server/syntheticDataEngine.ts';
import {
  EXPECTED_MIGRATIONS,
  resolveSupabaseConfig,
  validateMigrationSql,
  validateOfficialReadiness,
} from '../server/supabaseRepo.ts';
import { createSandboxV5Repository, createV5Repository } from '../server/v5Repo.ts';
import {
  buildAppointmentIcs,
  canonicalizePayosData,
  canTransitionPayosStatus,
  generatePayosOrderCode,
  signPayosData,
  verifyPayosSignature,
} from '../server/v5Routes.ts';
import { AUTH_ONE_TAP_STRINGS } from '../src/i18n/authOneTap.ts';
import { SHARE_STRINGS } from '../src/i18n/shareStrings.ts';
import { V5_STRINGS } from '../src/i18n/v5Strings.ts';
import { V7_STRINGS } from '../src/i18n/v7Strings.ts';
import { APP_PACKAGE_NAME, APP_VERSION } from '../src/shared/version.ts';
import {
  ADMIN_GEO_VERSION,
  computeGeoDemandHeatmap,
  deterministicBranchCoord,
  haversineKm,
  isValidCoordinate,
  VN_GEO_MARKETS,
} from '../src/shared/geoData.ts';
import {
  CURATED_MEDIA_ASSETS,
  getMediaCoverageSummary,
  MEDIA_UNIVERSE_TOTAL_TARGET,
} from '../src/shared/mediaRegistry.ts';
import {
  CREDENTIAL_TYPES_5,
  ECOSYSTEM_ADAPTERS_11,
  EDUCATION_ACADEMIES_8,
  EDUCATION_ROLES_16,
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

// 7. Extension 37 Master Data & Education Ecosystem Tests
test('Extension 37 master registries match specification counts', () => {
  assert.equal(EDUCATION_ROLES_16.length, 16);
  assert.equal(EDUCATION_ACADEMIES_8.length, 8);
  assert.equal(CREDENTIAL_TYPES_5.length, 5);
});

test('tuition promotions use integer VND math, block stacking, and block regulated courses', () => {
  const beautyCourse = seed.courses.find((c) => c.id === 'crs_beauty_101')!;
  const res = evaluateTuitionPromotion({ course: beautyCourse, code: 'SCHOLAR15', isAlumni: false });
  assert.equal(res.discountVnd, 720_000);
  assert.equal(res.finalTuitionVnd, 4_080_000);

  const alumniBlocked = evaluateTuitionPromotion({ course: beautyCourse, code: 'ALUMNI12', isAlumni: false });
  assert.equal(alumniBlocked.reason, 'alumni_only');

  const clinicalCourse = seed.courses.find((c) => c.id === 'crs_clinical_locked')!;
  const clinicalPromo = evaluateTuitionPromotion({ course: clinicalCourse, code: 'SCHOLAR15', isAlumni: true });
  assert.equal(clinicalPromo.discountVnd, 0);
  assert.equal(clinicalPromo.reason, 'regulated_no_promo');
});

test('quiz grading enforces 70% pass threshold', () => {
  assert.equal(gradeQuizAttempt([0, 1, 2], [0, 1, 2]).passed, true);
  assert.equal(gradeQuizAttempt([0, 1], [0, 0]).passed, false);
});

test('credential issuance forbids payment-only, unverified issuer, and regulated issuance', () => {
  const beautyCourse = seed.courses.find((c) => c.id === 'crs_beauty_101')!;
  const vivoraAcademy = seed.academies.find((a) => a.id === 'acad_vivora')!;
  const pendingAcademy = seed.academies.find((a) => a.id === 'acad_sen_pending')!;
  const completedEnr = seed.enrollments.find((e) => e.id === 'enr_01')!;
  const paidOnlyEnr = {
    ...completedEnr,
    id: 'enr_paid_only',
    completedLessonIds: [],
    practicalHoursLogged: 0,
    quizScorePct: null,
    practicalPassed: false,
  };

  assert.equal(
    validateCredentialIssuance({ course: beautyCourse, academy: vivoraAcademy, enrollment: paidOnlyEnr }).ok,
    false
  );
  assert.equal(
    validateCredentialIssuance({ course: beautyCourse, academy: pendingAcademy, enrollment: completedEnr }).ok,
    false
  );
  const clinicalCourse = seed.courses.find((c) => c.id === 'crs_clinical_locked')!;
  assert.equal(
    validateCredentialIssuance({ course: clinicalCourse, academy: vivoraAcademy, enrollment: completedEnr }).ok,
    false
  );
  assert.equal(
    validateCredentialIssuance({ course: beautyCourse, academy: vivoraAcademy, enrollment: completedEnr }).ok,
    true
  );
});

test('public QR credential view preserves privacy and flags synthetic demo credentials', () => {
  const beautyCourse = seed.courses.find((c) => c.id === 'crs_beauty_101')!;
  const vivoraAcademy = seed.academies.find((a) => a.id === 'acad_vivora')!;
  const completedEnr = seed.enrollments.find((e) => e.id === 'enr_01')!;
  const cred = createCredentialRecord({
    course: beautyCourse,
    academy: vivoraAcademy,
    enrollment: completedEnr,
    issuerActorName: 'Admin Demo',
    isDemoMode: true,
    existingCount: 2,
  });
  const privatePassport = { ...seed.skillPassports[0], showPublicHolderName: false, showPracticalHours: false };
  const pub = buildPublicCredentialView(cred, privatePassport, completedEnr);
  assert.equal(pub.realWorldValid, false);
  assert.equal(pub.isDemoSynthetic, true);
  assert.ok(pub.holderDisplayName.includes('***'));
  assert.equal(pub.practicalHoursLogged, undefined);
});

test('education finance summary computes exact integer VND totals', () => {
  const sum = summarizeEducationFinance(seed.educationFinance);
  assert.equal(sum.grossTuitionVnd, 5_980_000);
  assert.equal(sum.scholarshipsVnd, 720_000);
  assert.equal(sum.instructorPayoutsVnd, 1_200_000);
  assert.equal(sum.netRevenueVnd, 4_780_000);
});

// 8. SMP 03 Category Architecture, Navigation, Universal Search & Real QR Tests
test('C01-C08 category architecture maps all 36 IND codes without loss or duplication', () => {
  assert.equal(MAIN_CATEGORIES_8.length, 8);
  const mappedCodes = MAIN_CATEGORIES_8.flatMap((c) => c.industryCodes);
  const uniqueMapped = new Set(mappedCodes);
  assert.equal(mappedCodes.length, uniqueMapped.size);
  for (const ind of INDUSTRIES_36) {
    assert.equal(uniqueMapped.has(ind.code), true, `Missing mapping for ${ind.code}`);
  }
});

test('universal search handles Vietnamese diacritics, excludes private data, and enforces workspace RBAC', () => {
  assert.equal(normalizeSearchText('Chăm sóc da Đẹp'), 'cham soc da dep');
  const vnRes = searchCatalog(seed, { query: 'cham soc da', locale: 'vi-VN', allowedWorkspaces: ['consumer', 'demo'] });
  assert.ok(vnRes.groups.services.length > 0, 'Expected Vietnamese accent-insensitive service match');

  const privDs = createSeedDataset();
  privDs.careRoutines.push({
    id: 'rt_priv_test',
    userId: 'usr_demo_consumer',
    dimension: 'mental',
    title: 'ZXQPrivateTherapyNote991',
    schedule: 'Daily',
    completedToday: false,
    archived: false,
    createdAt: '2026-12-24T00:00:00Z',
  });
  const privRes = searchCatalog(privDs, { query: 'ZXQPrivateTherapyNote991', locale: 'vi-VN', allowedWorkspaces: ['consumer'] });
  assert.equal(privRes.total, 0, 'Private care routines must never be indexed in universal search');

  const adminCheck = searchCatalog(seed, { query: 'admin center', locale: 'en', allowedWorkspaces: ['consumer'] });
  assert.equal(adminCheck.groups.modules.some((m) => m.targetWorkspace === 'admin'), false, 'Admin workspace must not leak to consumer');
});

test('centralized navigation engine matches SMP 03 group counts and mobile tab order', () => {
  assert.equal(BUSINESS_NAV_5.length, 5);
  assert.equal(TRAINING_NAV_5.length, 5);
  assert.equal(ADMIN_NAV_7.length, 7);
  assert.deepEqual(MOBILE_NAV_5.map((m) => m.id), ['home', 'explore', 'bookings', 'myLife', 'account']);
  assert.ok(MODULE_DIRECTORY.length >= 10);
});

test('real ISO/IEC 18004 QR matrix generates valid scannable module grid for Vercel verify URL', () => {
  const url = 'https://vivora-asia.vercel.app/?verify=VIV-CRED-2026-0001';
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  assert.ok(qr.modules.size >= 21, 'QR code version 1+ must be at least 21x21 modules');
});

// 9. SMP 04 Environment Policy, Feature Control Engine, Synthetic Data & Official Bootstrap Tests
test('Feature Control Engine separates commercial override from RBAC, compliance, and integration gates', () => {
  const byId = (id: string) => FEATURE_CONTROL_REGISTRY.find((f) => f.id === id)!;

  assert.equal(ENV_POLICY_MATRIX.build.overrideCommercialEntitlements, true);
  assert.equal(ENV_POLICY_MATRIX.official.overrideCommercialEntitlements, false);
  assert.equal(ENV_POLICY_MATRIX.official.allowTestDataGenerator, false);

  // Build overrides commercial subscription wall for Promotions (FC04)
  const fc04Build = evaluateFeatureControl(byId('FC04'), { appMode: 'build', hasActivePaidPlan: false });
  assert.equal(fc04Build.enabled, true);
  assert.equal(fc04Build.reason, 'build_entitlement_override');

  // Official enforces subscription wall for Promotions (FC04)
  const fc04Official = evaluateFeatureControl(byId('FC04'), { appMode: 'official', hasActivePaidPlan: false });
  assert.equal(fc04Official.enabled, false);
  assert.equal(fc04Official.reason, 'subscription_required');

  // Build NEVER overrides compliance gates (FC12 Clinical Healthcare, FC13 Live Payments)
  const fc12Build = evaluateFeatureControl(byId('FC12'), {
    appMode: 'build',
    userPermissions: new Set(['admin.overview', 'business.overview']),
    hasActivePaidPlan: true,
  });
  assert.equal(fc12Build.enabled, false);
  assert.equal(fc12Build.reason, 'compliance_gated');

  const fc13Build = evaluateFeatureControl(byId('FC13'), {
    appMode: 'build',
    userPermissions: new Set(['admin.overview']),
    hasActivePaidPlan: true,
  });
  assert.equal(fc13Build.enabled, false);
  assert.equal(fc13Build.reason, 'compliance_gated');

  // Build NEVER overrides RBAC permission (FC09 Business OS without business.overview)
  const fc09NoPerm = evaluateFeatureControl(byId('FC09'), {
    appMode: 'build',
    userPermissions: new Set<string>(),
    hasActivePaidPlan: false,
  });
  assert.equal(fc09NoPerm.enabled, false);
  assert.equal(fc09NoPerm.reason, 'permission_denied');

  // Unconfigured external integrations remain blocked even with admin permission (FC16 Supabase)
  const fc16Admin = evaluateFeatureControl(byId('FC16'), {
    appMode: 'build',
    userPermissions: new Set(['admin.overview']),
    hasActivePaidPlan: true,
  });
  assert.equal(fc16Admin.enabled, false);
  assert.equal(fc16Admin.reason, 'configuration_required');

  // Test Data Control Center (FC15) is strictly blocked in Official even for admin
  const fc15Official = evaluateFeatureControl(byId('FC15'), {
    appMode: 'official',
    userPermissions: new Set(['admin.overview']),
    hasActivePaidPlan: true,
  });
  assert.equal(fc15Official.enabled, false);
  assert.equal(fc15Official.reason, 'environment_blocked');
});

test('Synthetic Data Engine small & standard presets are deterministic, reconciled, and include failure scenarios', () => {
  const s1 = generateSyntheticDataset({ preset: 'small', env: 'build', seedNumber: 20260401 });
  const s2 = generateSyntheticDataset({ preset: 'small', env: 'build', seedNumber: 20260401 });
  assert.equal(s1.organizations.length, DATASET_PRESETS.small.organizations);
  assert.equal(s1.appointments.length, DATASET_PRESETS.small.appointments);
  assert.equal(s1.orders.length, DATASET_PRESETS.small.orders);
  assert.equal(s1.reconciliation.valid, true);
  assert.equal(s1.reconciliation.orphanBranches, 0);
  assert.equal(s1.reconciliation.orphanServices, 0);
  assert.equal(s1.reconciliation.orphanAppointments, 0);
  assert.equal(s1.reconciliation.negativeTotals, 0);
  assert.equal(s1.reconciliation.reconciledOrdersRevenueVnd, s2.reconciliation.reconciledOrdersRevenueVnd);
  assert.equal(s1.reconciliation.reconciledRefundsVnd, s2.reconciliation.reconciledRefundsVnd);
  assert.ok(s1.customers.every((c) => c.email.endsWith('.test.vivora.asia')));

  const std = generateSyntheticDataset({ preset: 'standard', env: 'build', seedNumber: 777 });
  assert.equal(std.organizations.length, DATASET_PRESETS.standard.organizations);
  assert.equal(std.appointments.length, DATASET_PRESETS.standard.appointments);
  assert.equal(std.orders.length, DATASET_PRESETS.standard.orders);
  assert.equal(std.reviews.length, DATASET_PRESETS.standard.reviews);
  assert.equal(std.reconciliation.valid, true);
  assert.ok(std.reconciliation.failedScenarios.cancelledAppointments > 0);
  assert.ok(std.reconciliation.failedScenarios.refundedOrders > 0);
  assert.ok(std.reconciliation.failedScenarios.pendingVerifications > 0);
  assert.ok(std.reconciliation.failedScenarios.lowStockProducts > 0);
  assert.ok(std.reconciliation.failedScenarios.regulatedLockedServices > 0);
});

test('Synthetic Data Engine large preset hits SMP 04 scale targets with zero integrity errors', () => {
  const large = generateSyntheticDataset({ preset: 'large', env: 'build', seedNumber: 9001 });
  assert.equal(large.organizations.length, 300);
  assert.equal(large.branches.length, 500);
  assert.equal(large.professionals.length, 2_000);
  assert.equal(large.customers.length, 10_000);
  assert.equal(large.services.length, 5_000);
  assert.equal(large.products.length, 8_000);
  assert.equal(large.appointments.length, 50_000);
  assert.equal(large.orders.length, 30_000);
  assert.equal(large.reviews.length, 20_000);
  assert.equal(large.coursesCount, 200);
  assert.equal(large.promotionsCount, 150);
  assert.equal(large.suppliersCount, 100);
  assert.equal(large.partnersCount, 500);
  assert.equal(large.historyMonths, 24);
  assert.equal(large.reconciliation.valid, true);
  assert.equal(large.reconciliation.orphanBranches, 0);
  assert.equal(large.reconciliation.orphanServices, 0);
  assert.equal(large.reconciliation.orphanAppointments, 0);
  assert.equal(large.reconciliation.negativeTotals, 0);
});

test('Official zero-transaction bootstrap starts with strictly zero sample business data and disabled flags', () => {
  const empty = createOfficialEmptyDataset();
  assert.equal(empty.organizations.length, 0);
  assert.equal(empty.branches.length, 0);
  assert.equal(empty.professionals.length, 0);
  assert.equal(empty.customers.length, 0);
  assert.equal(empty.services.length, 0);
  assert.equal(empty.products.length, 0);
  assert.equal(empty.appointments.length, 0);
  assert.equal(empty.orders.length, 0);
  assert.equal(empty.loyaltyTransactions.length, 0);
  assert.equal(empty.credentials.length, 0);
  assert.equal(empty.referrals.length, 0);
  assert.ok(empty.featureFlags.length > 0);
  assert.equal(empty.featureFlags.every((f) => !f.enabledInOfficial && !f.enabledInDemo), true);
});

// 10. SMP 05 Verification: Official Readiness, Media Universe, GEO Engine, Smart Booking V2, Data Universe V2
test('Official readiness check rejects unsafe configs and passes hardened config', () => {
  const unsafe = validateOfficialReadiness({
    mode: 'official',
    demoLoginEnabled: true,
    demoResetEnabled: true,
    testDataSeedEnabled: true,
    supabaseConfigured: false,
  });
  assert.equal(unsafe.ready, false);
  assert.equal(unsafe.blockers.length, 4);

  const safe = validateOfficialReadiness({
    mode: 'official',
    demoLoginEnabled: false,
    demoResetEnabled: false,
    testDataSeedEnabled: false,
    supabaseConfigured: true,
  });
  assert.equal(safe.ready, true);
  assert.equal(safe.blockers.length, 0);
});

test('Media Universe catalogs 14 real verified assets cleanly apart from the 3,200 target', () => {
  const summary = getMediaCoverageSummary(CURATED_MEDIA_ASSETS);
  assert.equal(summary.actualTotal, 14);
  assert.equal(MEDIA_UNIVERSE_TOTAL_TARGET, 3200);
  assert.equal(summary.targetTotal, 3200);
  assert.equal(summary.duplicates, 0);
  assert.equal(summary.brokenCount, 0);
  for (const asset of CURATED_MEDIA_ASSETS) {
    const srcPath = path.resolve(process.cwd(), asset.sourcePath);
    const diskPath = path.resolve(process.cwd(), 'public', asset.url.replace(/^\/+/, ''));
    assert.equal(fs.existsSync(srcPath), true, `Missing canonical source asset: ${srcPath}`);
    assert.equal(fs.existsSync(diskPath), true, `Missing asset on disk: ${diskPath}`);
    const srcHash = crypto.createHash('sha256').update(fs.readFileSync(srcPath)).digest('hex').slice(0, 12);
    const pubHash = crypto.createHash('sha256').update(fs.readFileSync(diskPath)).digest('hex').slice(0, 12);
    assert.equal(srcHash, pubHash, `Source/public SHA-256 mismatch for ${asset.id}`);
    assert.equal(srcHash, asset.sha256Prefix, `Registry SHA-256 prefix drift for ${asset.id}`);
  }
});

test('GEO engine covers 8 Vietnamese markets with valid bounds, distance math, and heatmap aggregation', () => {
  assert.equal(ADMIN_GEO_VERSION, 'VN-2026-V1');
  assert.equal(VN_GEO_MARKETS.length, 8);
  const coord = deterministicBranchCoord('Hà Nội', 'syn_br_42');
  assert.equal(isValidCoordinate(coord.lat, coord.lng), true);
  assert.equal(coord.marketCode, 'VN-HN');
  const dist = haversineKm(10.7769, 106.7009, 21.0285, 105.8542);
  assert.ok(dist > 1100 && dist < 1200, `Expected HCMC-Hanoi distance ~1145km, got ${dist}`);
  const heat = computeGeoDemandHeatmap(seed.branches, { 'TP. Hồ Chí Minh': 5 });
  assert.equal(heat.length, 8);
  assert.ok(heat.some((c) => c.city === 'TP. Hồ Chí Minh' && c.demandScore > 0));
});

test('Smart Booking V2.0 checks actual branch hours, staff schedules, and active conflicts', () => {
  const today = new Date().toISOString().slice(0, 10);
  const bookableSvc = seed.services.find((s) => !s.regulated)!;
  const openRes = computeRealAvailableSlots({
    service: bookableSvc,
    branches: seed.branches,
    professionals: seed.professionals,
    appointments: seed.appointments,
    date: today,
  });
  assert.equal(openRes.availableToday, true);
  assert.ok(openRes.openSlots.length > 0);

  const closedRes = computeRealAvailableSlots({
    service: bookableSvc,
    branches: seed.branches.map((b) => ({ ...b, status: 'maintenance' })),
    professionals: seed.professionals,
    appointments: seed.appointments,
    date: today,
  });
  assert.equal(closedRes.availableToday, false);
  assert.equal(closedRes.reason, 'branch_closed');

  const regSvc = seed.services.find((s) => s.regulated)!;
  const regRes = computeRealAvailableSlots({
    service: regSvc,
    branches: seed.branches,
    professionals: seed.professionals,
    appointments: seed.appointments,
    date: today,
  });
  assert.equal(regRes.availableToday, false);
  assert.equal(regRes.reason, 'regulated_locked');
});

test('Data Universe V2.0 presentation_demo is localized/geo-tagged and Ultra batch lifecycle works', () => {
  const demo = generateSyntheticDataset({ preset: 'presentation_demo', env: 'demo', seedNumber: 505 });
  assert.equal(demo.organizations.length, 24);
  assert.equal(demo.appointments.length, 480);
  assert.equal(demo.reconciliation.valid, true);
  assert.ok(demo.branches.every((b) => typeof b.latitude === 'number' && typeof b.longitude === 'number'));
  // Confirm real 5-language differentiation (no identical allLoc copy on generated products)
  assert.notEqual(demo.products[0].name['vi-VN'], demo.products[0].name.en);
  assert.notEqual(demo.products[0].name.en, demo.products[0].name['ja-JP']);

  assert.equal(DATASET_PRESETS.ultra.organizations, 1_000);
  assert.equal(DATASET_PRESETS.ultra.appointments, 500_000);
  assert.equal(DATASET_PRESETS.ultra.loyaltyTransactions, 1_000_000);

  const job = createUltraBatchPlan(20260501);
  assert.equal(job.status, 'queued');
  const cancelled = cancelUltraBatchJob(job.batchId);
  assert.equal(cancelled?.status, 'cancelled');
});

// 11. SMP 06+07 V5.0 Verification: Strict DB Isolation, V5 i18n Parity, PayOS HMAC, ICS Invite, Concurrent Booking
test('resolveSupabaseConfig forbids shared fallback and rejects identical Demo/Official DB URLs', () => {
  const sharedOnly = resolveSupabaseConfig('official', {
    SUPABASE_URL: 'https://shared.supabase.co',
    SUPABASE_SERVICE_ROLE_KEY: 'shared-key',
  });
  assert.equal(sharedOnly.configured, false);
  assert.equal(sharedOnly.isolationError, 'OFFICIAL_SUPABASE_CREDENTIALS_REQUIRED');

  const identical = resolveSupabaseConfig('official', {
    DEMO_SUPABASE_URL: 'https://same-project.supabase.co/',
    DEMO_SUPABASE_SERVICE_ROLE_KEY: 'demo-key',
    OFFICIAL_SUPABASE_URL: 'https://same-project.supabase.co',
    OFFICIAL_SUPABASE_SERVICE_ROLE_KEY: 'off-key',
  });
  assert.equal(identical.configured, false);
  assert.equal(identical.isolationError, 'IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN');

  const readinessBlocked = validateOfficialReadiness({
    mode: 'demo',
    demoLoginEnabled: true,
    demoResetEnabled: true,
    testDataSeedEnabled: true,
    supabaseConfigured: false,
    isolationError: identical.isolationError,
  });
  assert.equal(readinessBlocked.ready, false);
  assert.ok(readinessBlocked.blockers.includes('IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN'));

  const isolatedDemo = resolveSupabaseConfig('demo', {
    DEMO_SUPABASE_URL: 'https://vivora-demo.supabase.co',
    DEMO_SUPABASE_SERVICE_ROLE_KEY: 'demo-key',
    OFFICIAL_SUPABASE_URL: 'https://vivora-official.supabase.co',
    OFFICIAL_SUPABASE_SERVICE_ROLE_KEY: 'off-key',
  });
  assert.equal(isolatedDemo.configured, true);
  assert.equal(isolatedDemo.source, 'demo_env');
  assert.equal(isolatedDemo.isolationError, null);

  const isolatedOfficial = resolveSupabaseConfig('official', {
    DEMO_SUPABASE_URL: 'https://vivora-demo.supabase.co',
    DEMO_SUPABASE_SERVICE_ROLE_KEY: 'demo-key',
    OFFICIAL_SUPABASE_URL: 'https://vivora-official.supabase.co',
    OFFICIAL_SUPABASE_SERVICE_ROLE_KEY: 'off-key',
  });
  assert.equal(isolatedOfficial.configured, true);
  assert.equal(isolatedOfficial.source, 'official_env');
  assert.equal(isolatedOfficial.isolationError, null);
});

test('V5_STRINGS has identical key parity across all 5 supported languages', () => {
  const baseKeys = collectKeys(V5_STRINGS['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(V5_STRINGS[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `V5_STRINGS key mismatch in locale ${locale}`);
  }
});

test('AUTH_ONE_TAP_STRINGS has identical key parity across all 5 supported languages', () => {
  const baseKeys = collectKeys(AUTH_ONE_TAP_STRINGS['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(AUTH_ONE_TAP_STRINGS[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `AUTH_ONE_TAP_STRINGS key mismatch in locale ${locale}`);
  }
});

test('SHARE_STRINGS has identical key parity across all 5 supported languages', () => {
  const baseKeys = collectKeys(SHARE_STRINGS['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(SHARE_STRINGS[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `SHARE_STRINGS key mismatch in locale ${locale}`);
  }
});

test('PayOS official canonical HMAC-SHA256 verification sorts keys, handles nulls, and rejects JSON.stringify mismatches', () => {
  const secret = 'test_payos_checksum_key_2026';
  const data = {
    reference: 'REF-01',
    amount: 450000,
    note: null,
    orderCode: 100234,
    items: [{ price: 450000, name: 'Facial' }],
  };
  const canonical = canonicalizePayosData(data);
  assert.equal(
    canonical,
    'amount=450000&items=[{"name":"Facial","price":450000}]&note=&orderCode=100234&reference=REF-01'
  );
  const validSig = signPayosData(data, secret);
  assert.equal(verifyPayosSignature(data, validSig, secret), true);
  // Signing raw JSON.stringify must NOT pass canonical verification
  const legacyJsonSig = crypto.createHmac('sha256', secret).update(JSON.stringify(data)).digest('hex');
  assert.equal(verifyPayosSignature(data, legacyJsonSig, secret), false);
  // Tampered amount or wrong secret or invalid hex must fail
  assert.equal(verifyPayosSignature({ ...data, amount: 1000 }, validSig, secret), false);
  assert.equal(verifyPayosSignature(data, validSig, 'wrong_key'), false);
  assert.equal(verifyPayosSignature(data, 'not-hex', secret), false);

  // Order code & state transitions
  const orderCode = generatePayosOrderCode();
  assert.ok(Number.isSafeInteger(orderCode) && orderCode > 0);
  assert.equal(canTransitionPayosStatus('pending', 'paid'), true);
  assert.equal(canTransitionPayosStatus('paid', 'refunded'), true);
  assert.equal(canTransitionPayosStatus('cancelled', 'paid'), false);
  assert.equal(canTransitionPayosStatus('refunded', 'paid'), false);
});

test('Smart Booking 4.0 ICS invite generator includes VTIMEZONE, DTSTAMP, TZID, and RFC 5545 escaping', () => {
  const ics = buildAppointmentIcs({
    id: 'apt_v6_01',
    summary: 'VIVORA Facial; Deluxe, Session\nRoom 2',
    date: '2026-12-28',
    timeSlot: '14:30',
    endTime: '15:30',
    location: 'VIVORA, District 1; Flagship',
  });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VTIMEZONE'));
  assert.ok(ics.includes('TZID:Asia/Ho_Chi_Minh'));
  assert.ok(ics.includes('DTSTAMP:'));
  assert.ok(ics.includes('DTSTART;TZID=Asia/Ho_Chi_Minh:20261228T143000'));
  assert.ok(ics.includes('DTEND;TZID=Asia/Ho_Chi_Minh:20261228T153000'));
  assert.ok(ics.includes('SUMMARY:VIVORA Facial\\; Deluxe\\, Session\\nRoom 2'));
  assert.ok(ics.includes('UID:apt_v6_01@vivora-asia.vercel.app'));
  assert.ok(ics.endsWith('END:VCALENDAR'));
});

test('Smart Booking 4.0 detects staff, room, equipment, and unexpired hold overlaps while ignoring expired holds', () => {
  const date = '2026-12-29';
  const nowMs = Date.parse('2026-12-29T09:00:00+07:00');
  const appts = [
    {
      ...seed.appointments[0],
      id: 'apt_v6_base',
      professionalId: 'pro_ha',
      roomId: 'room_vip_1',
      equipmentId: 'eq_laser_01',
      date,
      timeSlot: '10:00',
      endTime: '11:00',
      status: 'confirmed' as const,
    },
  ];
  const holds = [
    {
      id: 'hold_active',
      professionalId: 'pro_other',
      roomId: 'room_vip_2',
      startsAtIso: '2026-12-29T13:00:00+07:00',
      endsAtIso: '2026-12-29T14:00:00+07:00',
      expiresAtIso: '2026-12-29T09:15:00+07:00',
      status: 'held' as const,
    },
    {
      id: 'hold_expired',
      professionalId: 'pro_other',
      roomId: 'room_vip_2',
      startsAtIso: '2026-12-29T15:00:00+07:00',
      endsAtIso: '2026-12-29T16:00:00+07:00',
      expiresAtIso: '2026-12-29T08:50:00+07:00',
      status: 'held' as const,
    },
  ];

  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_ha', date, startTime: '10:30', durationMinutes: 45, nowMs }).reason,
    'staff_overlap'
  );
  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_other', roomId: 'room_vip_1', date, startTime: '10:15', durationMinutes: 30, nowMs }).reason,
    'room_overlap'
  );
  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_other', equipmentId: 'eq_laser_01', date, startTime: '10:45', durationMinutes: 30, nowMs }).reason,
    'equipment_overlap'
  );
  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_other', date, startTime: '13:30', durationMinutes: 30, nowMs }).reason,
    'hold_overlap'
  );
  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_other', date, startTime: '15:00', durationMinutes: 60, nowMs }).conflict,
    false
  );
  assert.equal(
    hasBookingConflictV4({ appointments: appts, holds, professionalId: 'pro_ha', date, startTime: '11:00', durationMinutes: 60, nowMs }).conflict,
    false
  );
});

// 12. SMP 08+09+10 V6.0 Verification: PostgreSQL Migration Repair & Fail-Closed Official Repo
test('All PostgreSQL migrations 001-006 pass static syntax, FK type, and column validation', () => {
  const dir = path.resolve(process.cwd(), 'supabase/migrations');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  assert.deepEqual(files, EXPECTED_MIGRATIONS);

  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    const res = validateMigrationSql(sql, file);
    assert.equal(res.valid, true, res.errors.join('\n'));
  }

  // Confirm validator actually catches the defects we repaired
  assert.equal(validateMigrationSql('CREATE POLICY IF NOT EXISTS p ON t FOR SELECT USING (true);', 'bad.sql').valid, false);
  assert.equal(validateMigrationSql('organization_id TEXT REFERENCES organizations(id)', 'bad.sql').valid, false);
  assert.equal(validateMigrationSql('CREATE INDEX idx ON appointments (professional_id, date, time_slot);', 'bad.sql').valid, false);
});

test('createV5Repository fails closed in official mode when Supabase client is missing', () => {
  assert.throws(() => createV5Repository('official', null), /OFFICIAL_DATABASE_REQUIRED/);
  const demoRepo = createV5Repository('demo', null);
  assert.equal(demoRepo.driver, 'sandbox_in_memory');
});

// 13. VIVORA V7.0 Verification: Governance, V7 i18n, Booking 5.0, Integration Readiness, PWA & SEO
test('package governance aligns vivora 7.2.0 with version registry and bun.lock', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
  assert.equal(pkg.name, APP_PACKAGE_NAME);
  assert.equal(pkg.name, 'vivora');
  assert.equal(pkg.version, APP_VERSION);
  assert.equal(pkg.version, '7.2.0');
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'bun.lock')), true);
  assert.ok(pkg.scripts.build.includes('sync-media-assets.ts --sync'));
});

test('V7_STRINGS has identical key parity across all 5 supported languages', () => {
  const baseKeys = collectKeys(V7_STRINGS['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(V7_STRINGS[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `V7_STRINGS key mismatch in locale ${locale}`);
  }
});

test('Smart Booking 5.0 enforces multi-service buffers, breaks, holidays, group capacity, recurring dates, and refund tiers', () => {
  const services = [
    { id: 's1', durationMinutes: 60, prepMinutes: 10, bufferMinutes: 15, priceVnd: 500_000, depositVnd: 100_000, capacity: 2, regulated: false },
    { id: 's2', durationMinutes: 30, prepMinutes: 5, bufferMinutes: 10, priceVnd: 300_000, depositVnd: 50_000, capacity: 4, regulated: false },
  ];

  // Valid 2-guest booking (prep=10, svc=90, buf=15 -> 115 min total, 1,600,000 VND)
  const ok = evaluateBookingV5({
    services,
    guestCount: 2,
    date: '2026-12-30',
    startTime: '09:00',
    branchOpenTime: '08:00',
    branchCloseTime: '20:00',
    staffBreaks: [{ startTime: '12:00', endTime: '13:00' }],
    appointments: [],
    professionalId: 'pro_v7',
    recurringWeeks: 3,
  });
  assert.equal(ok.allowed, true);
  assert.equal(ok.blockedDurationMinutes, 115);
  assert.equal(ok.totalPriceVnd, 1_600_000);
  assert.equal(ok.requiredDepositVnd, 300_000);
  assert.deepEqual(ok.recurringDates, ['2026-12-30', '2027-01-06', '2027-01-13']);

  // Group capacity exceeded -> waitlist eligible when allowed
  const cap = evaluateBookingV5({
    services,
    guestCount: 3,
    date: '2026-12-30',
    startTime: '09:00',
    branchOpenTime: '08:00',
    branchCloseTime: '20:00',
    appointments: [],
    professionalId: 'pro_v7',
    allowWaitlist: true,
  });
  assert.equal(cap.allowed, false);
  assert.equal(cap.reason, 'capacity_exceeded');
  assert.equal(cap.waitlistEligible, true);

  // Staff break collision
  const brk = evaluateBookingV5({
    services,
    guestCount: 1,
    date: '2026-12-30',
    startTime: '11:00',
    branchOpenTime: '08:00',
    branchCloseTime: '20:00',
    staffBreaks: [{ startTime: '12:00', endTime: '13:00' }],
    appointments: [],
    professionalId: 'pro_v7',
  });
  assert.equal(brk.reason, 'staff_break');

  // Holiday closure on recurring week 2
  const hol = evaluateBookingV5({
    services,
    guestCount: 1,
    date: '2026-12-30',
    startTime: '09:00',
    branchOpenTime: '08:00',
    branchCloseTime: '20:00',
    branchHolidays: ['2027-01-06'],
    appointments: [],
    professionalId: 'pro_v7',
    recurringWeeks: 2,
  });
  assert.equal(hol.reason, 'holiday_closed');

  // Refund policy tiers & recurring date helper
  assert.equal(expandRecurringDates('2026-12-30', 2).length, 2);
  assert.equal(calculateRefundPolicyVnd({ paidAmountVnd: 1_000_000, hoursBeforeAppointment: 30 }).refundVnd, 1_000_000);
  assert.equal(calculateRefundPolicyVnd({ paidAmountVnd: 1_000_000, hoursBeforeAppointment: 12 }).refundVnd, 500_000);
  assert.equal(calculateRefundPolicyVnd({ paidAmountVnd: 1_000_000, hoursBeforeAppointment: 2 }).refundVnd, 0);
  assert.equal(calculateRefundPolicyVnd({ paidAmountVnd: 1_000_000, hoursBeforeAppointment: 48, isNoShow: true }).refundVnd, 0);
});

test('Integration Readiness Center tracks 9 providers, blocks identical DB URLs, and never leaks secrets', () => {
  const fakeSecret = 'super_secret_value_never_leak_987654';
  const list = getIntegrationReadinessList('official', {
    DEMO_SUPABASE_URL: 'https://same.supabase.co',
    DEMO_SUPABASE_SERVICE_ROLE_KEY: fakeSecret,
    OFFICIAL_SUPABASE_URL: 'https://same.supabase.co',
    OFFICIAL_SUPABASE_SERVICE_ROLE_KEY: fakeSecret,
    PAYOS_CHECKSUM_KEY: fakeSecret,
    GEMINI_API_KEY: fakeSecret,
  });
  assert.equal(list.totalCount, 9);
  assert.ok(list.officialBlockers.includes('IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN'));
  assert.equal(JSON.stringify(list).includes(fakeSecret), false, 'Secret value leaked into readiness response');
});

test('PWA manifest, icons, and safe service worker exclusions satisfy V7.0 compliance', () => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'public/manifest.json'), 'utf8'));
  assert.equal(manifest.id, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.short_name.length <= 12);
  const has192Any = manifest.icons.some((i: { sizes: string; purpose?: string }) => i.sizes === '192x192' && i.purpose === 'any');
  const has512Any = manifest.icons.some((i: { sizes: string; purpose?: string }) => i.sizes === '512x512' && i.purpose === 'any');
  const has512Maskable = manifest.icons.some((i: { sizes: string; purpose?: string }) => i.sizes === '512x512' && i.purpose === 'maskable');
  assert.equal(has192Any, true);
  assert.equal(has512Any, true);
  assert.equal(has512Maskable, true);
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public/apple-touch-icon.png')), true);
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public/favicon.ico')), true);
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public/favicon-32x32.png')), true);
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'public/favicon-16x16.png')), true);

  const sw = fs.readFileSync(path.resolve(process.cwd(), 'public/sw.js'), 'utf8');
  for (const term of ['/api/', 'auth', 'health', 'skin-journal', 'loyalty', 'payos', 'checkout', 'booking']) {
    assert.ok(sw.includes(term), `Service worker missing exclusion for ${term}`);
  }
});

test('SEO metadata, Schema.org JSON-LD, robots.txt, and sitemap.xml are valid', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(html.includes('application/ld+json'));
  assert.ok(html.includes('"WebApplication"'));
  assert.ok(html.includes('"softwareVersion": "7.2.0"'));
  assert.ok(html.includes('apple-touch-icon.png'));

  const robots = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Disallow: /mylife'));
  assert.ok(robots.includes('Sitemap:'));

  const sitemap = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<urlset'));
  assert.ok(sitemap.includes('https://vivora-asia.vercel.app/'));
});

// 14. VIVORA V7.1 Extension Verification: 16 Roles, 12 Simulation Adapters, 35 Config Domains
test('V7.1 Experience Center provides all 16 required roles plus RBAC assignments', () => {
  const requiredRoles = [
    'consumer',
    'family_manager',
    'professional',
    'business_owner',
    'branch_manager',
    'receptionist',
    'academy_admin',
    'instructor',
    'student',
    'supplier',
    'affiliate',
    'recruiter',
    'platform_ops',
    'customer_support',
    'finance_admin',
    'platform_admin',
  ];
  const ds = createSeedDataset();
  for (const key of requiredRoles) {
    const profile = DEMO_USERS[key];
    assert.ok(profile, `Missing DEMO_USERS entry for ${key}`);
    assert.equal(profile.isDemo, true);
    const assignments = ds.roleAssignments.filter((ra) => ra.userId === profile.id);
    assert.ok(assignments.length > 0, `Missing RBAC roleAssignments for ${key} (${profile.id})`);
  }
  // Legacy marketing persona kept for backward compatibility
  assert.ok(DEMO_USERS.marketing);
});

test('V7.1 Simulation Adapter Framework exposes 12 adapters and strictly blocks OFFICIAL mode', () => {
  assert.equal(SIMULATION_ADAPTERS_12.length, 12);
  const buildState = getSimulationState('build');
  assert.equal(buildState.adapters.length, 12);
  assert.equal(buildState.simulatedOnly, true);
  assert.equal(buildState.externalCallsBlocked, true);

  setAdapterScenario('build', 'payos', 'TIMEOUT');
  const log = runAdapterSimulation({ appMode: 'build', adapterId: 'payos', actorId: 'usr_demo_admin' });
  assert.equal(log.scenario, 'TIMEOUT');
  assert.equal(log.simulated, true);
  assert.equal(log.externalCallMade, false);
  setAdapterScenario('build', 'payos', 'SUCCESS');

  assert.throws(() => getSimulationState('official'), /SIMULATION_DISABLED_IN_OFFICIAL/);
  assert.throws(() => setAdapterScenario('official', 'payos', 'FAILED'), /SIMULATION_DISABLED_IN_OFFICIAL/);
  assert.throws(
    () => runAdapterSimulation({ appMode: 'official', adapterId: 'payos', actorId: 'usr_demo_admin' }),
    /SIMULATION_DISABLED_IN_OFFICIAL/
  );
  assert.throws(() => setAdapterScenario('build', 'google_oauth', 'RETRY'), /SCENARIO_NOT_SUPPORTED/);
});

test('V7.1 Configuration Center exposes 35 domains and live-updates downstream refund math', () => {
  assert.equal(CONFIG_DOMAINS_35.length, 35);
  const scope = 'test_v71_scope';
  const initial = resetRuntimeConfig(scope);
  const baseRefund = calculateRefundPolicyVnd({
    paidAmountVnd: 1_000_000,
    hoursBeforeAppointment: 12,
    fullRefundHours: initial.cancellationPolicy.fullRefundHours,
    partialRefundHours: initial.cancellationPolicy.partialRefundHours,
    partialRefundPercent: initial.cancellationPolicy.partialRefundPercent,
    noShowRefundPercent: initial.cancellationPolicy.noShowRefundPercent,
  });
  assert.equal(baseRefund.refundVnd, 500_000);
  assert.equal(baseRefund.refundPercent, 50);

  const updated = updateRuntimeConfig(scope, 'cancellationPolicy', {
    fullRefundHours: 10,
    partialRefundPercent: 80,
  });
  const nextRefund = calculateRefundPolicyVnd({
    paidAmountVnd: 1_000_000,
    hoursBeforeAppointment: 12,
    fullRefundHours: updated.cancellationPolicy.fullRefundHours,
    partialRefundHours: updated.cancellationPolicy.partialRefundHours,
    partialRefundPercent: updated.cancellationPolicy.partialRefundPercent,
    noShowRefundPercent: updated.cancellationPolicy.noShowRefundPercent,
  });
  assert.equal(nextRefund.refundVnd, 1_000_000);
  assert.equal(nextRefund.refundPercent, 100);

  const restored = resetRuntimeConfig(scope);
  assert.equal(restored.cancellationPolicy.fullRefundHours, 24);
  assert.equal(getRuntimeConfig(scope).cancellationPolicy.partialRefundPercent, 50);
});

// 15. VIVORA V7.2 Verification: Pure 5-Language Parity, Scoped Isolation, 35 Domains & 12 Real Scenarios
test('V72_STRINGS has identical key parity across all 5 languages', () => {
  const baseKeys = collectKeys(V72_STRINGS['vi-VN'] as unknown as Record<string, unknown>);
  for (const locale of ['en', 'zh-CN', 'ja-JP', 'ko-KR'] as const) {
    const keys = collectKeys(V72_STRINGS[locale] as unknown as Record<string, unknown>);
    assert.deepEqual(keys, baseKeys, `V72_STRINGS mismatch for ${locale}`);
  }
});

test('V7.2 sandbox simulation isolates independent sessions, writes outbox, and deduplicates webhooks', () => {
  clearSimulationScope('scope_a');
  clearSimulationScope('scope_b');

  setAdapterScenario('build', 'payos', 'TIMEOUT', 'scope_a');
  assert.equal(
    getSimulationState('build', 'scope_a').adapters.find((a) => a.id === 'payos')?.activeScenario,
    'TIMEOUT'
  );
  assert.equal(
    getSimulationState('build', 'scope_b').adapters.find((a) => a.id === 'payos')?.activeScenario,
    'SUCCESS'
  );

  const dsA = createSeedDataset();
  runAdapterSimulation({
    appMode: 'build',
    adapterId: 'smtp',
    scenario: 'SUCCESS',
    actorId: 'usr_demo_consumer',
    scopeKey: 'scope_a',
    dataset: dsA,
    subject: 'Test Sandbox Receipt',
  });
  assert.equal(getSimulationOutbox('build', 'scope_a').length, 1);
  assert.equal(getSimulationOutbox('build', 'scope_b').length, 0);

  const firstWh = runAdapterSimulation({
    appMode: 'build',
    adapterId: 'webhook_delivery',
    scenario: 'SUCCESS',
    actorId: 'usr_demo_admin',
    scopeKey: 'scope_a',
    idempotencyKey: 'wh_idem_001',
  });
  const dupWh = runAdapterSimulation({
    appMode: 'build',
    adapterId: 'webhook_delivery',
    scenario: 'SUCCESS',
    actorId: 'usr_demo_admin',
    scopeKey: 'scope_a',
    idempotencyKey: 'wh_idem_001',
  });
  assert.equal(firstWh.deduplicated, undefined);
  assert.equal(dupWh.deduplicated, true);

  clearSimulationScope('scope_a');
  clearSimulationScope('scope_b');
});

test('V7.2 all 35 config domains support editing, draft/publish/restore revisions, branch overrides, and validation', () => {
  const scope = 'v72_cfg_test';
  resetRuntimeConfig(scope);

  // Update a domain outside the original 5
  const updatedDomain = updateDomainConfig(scope, 'assessment_rules', { passScorePercent: 80 });
  assert.equal(updatedDomain.passScorePercent, 80);

  // Reject inconsistent cancellation windows
  assert.throws(
    () => updateRuntimeConfig(scope, 'cancellationPolicy', { fullRefundHours: 6, partialRefundHours: 12 }),
    /INCONSISTENT_CANCELLATION_WINDOW/
  );

  // Draft -> preview -> publish -> restore revision
  updateRuntimeConfig(scope, 'cancellationPolicy', { partialRefundPercent: 75 }, { mode: 'draft' });
  assert.equal(getRuntimeConfig(scope).cancellationPolicy.partialRefundPercent, 50);
  const rev1 = publishDraftConfig({ scopeKey: scope, actorId: 'usr_demo_admin', note: 'v2 test' });
  assert.equal(getRuntimeConfig(scope).cancellationPolicy.partialRefundPercent, 75);

  const snap = capturePolicySnapshot(scope);
  updateRuntimeConfig(scope, 'cancellationPolicy', { partialRefundPercent: 30 }, { mode: 'publish' });
  assert.equal(snap.cancellationPolicy.partialRefundPercent, 75); // Snapshot immutable

  // Branch override inherits org defaults except overridden fields
  updateRuntimeConfig(scope, 'bookingPolicy', { defaultBufferMinutes: 25 }, { branchId: 'br_anvy_d1' });
  assert.equal(getRuntimeConfig(scope, 'br_anvy_d1').bookingPolicy.defaultBufferMinutes, 25);
  assert.equal(getRuntimeConfig(scope, 'br_other').bookingPolicy.defaultBufferMinutes, 10);

  restoreConfigRevision(scope, rev1.revisionId);
  assert.equal(getRuntimeConfig(scope).cancellationPolicy.partialRefundPercent, 75);
  assert.equal(getFullConfigState(scope).domains.length, 35);
});

test('V7.2 all 12 real workflow scenarios (A–L) mutate sandbox records and failed payments block fulfillment', () => {
  const scope = 'v72_wf_test';
  clearWorkflowRuns(scope);
  clearSimulationScope(scope);
  resetRuntimeConfig(scope);
  const ds = createSeedDataset();

  for (const id of ALL_SCENARIO_IDS) {
    const res = executeWorkflowScenario({
      appMode: 'build',
      scenarioId: id,
      scopeKey: scope,
      dataset: ds,
      actorId: DEMO_USERS.consumer.id,
      actorName: DEMO_USERS.consumer.fullName,
      paymentScenario: 'SUCCESS',
    });
    assert.equal(res.status, 'COMPLETED', `Scenario ${id} failed unexpectedly`);
    assert.ok(res.steps.length >= 3, `Scenario ${id} missing steps`);
    assert.ok(res.createdRecordIds.length >= 1, `Scenario ${id} created no record IDs`);
    assert.ok(res.policySnapshot.snapshotId.startsWith('psn_'));
  }
  assert.equal(getWorkflowRuns(scope).length, 12);

  // Failed PayOS payment MUST block order fulfillment and leave stock unchanged
  const stockBefore = ds.products.find((p) => !p.regulated && p.stockQty >= 2)!.stockQty;
  const failedC = executeWorkflowScenario({
    appMode: 'build',
    scenarioId: 'C',
    scopeKey: scope,
    dataset: ds,
    actorId: DEMO_USERS.consumer.id,
    actorName: DEMO_USERS.consumer.fullName,
    paymentScenario: 'FAILED',
  });
  assert.equal(failedC.status, 'FAILED');
  assert.ok(failedC.recoveryAction);
  assert.equal(ds.products.find((p) => !p.regulated && p.stockQty >= 2)!.stockQty, stockBefore);
  clearWorkflowRuns(scope);
});

async function runAsyncTests() {
  const repo = createSandboxV5Repository();
  await repo.createSkinJournal({
    id: 'sj_u1',
    userId: 'user_a',
    date: '2026-12-24',
    hydration: 'Good',
    routine: 'AM gentle cleanse',
    createdAt: '2026-12-24T01:00:00Z',
  });
  assert.equal((await repo.listSkinJournal('user_a')).length, 1);
  assert.equal((await repo.listSkinJournal('user_b')).length, 0);
  assert.equal(await repo.deleteSkinJournal('user_b', 'sj_u1'), false);
  assert.equal(await repo.deleteSkinJournal('user_a', 'sj_u1'), true);

  await repo.createRfq({
    id: 'rfq_t1',
    organizationId: 'org_1',
    requesterUserId: 'owner_1',
    itemName: 'Botanical Serum Case',
    qty: 20,
    targetUnitPriceVnd: 180000,
    status: 'open',
    createdAt: '2026-12-24T01:00:00Z',
  });
  assert.equal((await repo.listRfqs(new Set(['org_1']), false)).length, 1);
  assert.equal((await repo.listRfqs(new Set(['org_2']), false)).length, 0);
  assert.equal((await repo.listRfqs(new Set(), true)).length, 1);
  passed += 1;
  console.log('PASS: V5Repository enforces per-user skin journal privacy and cross-tenant RFQ isolation');

  console.log(`\nAll ${passed} VIVORA verification tests passed.`);
}

runAsyncTests().catch((err) => {
  console.error(err);
  process.exit(1);
});


