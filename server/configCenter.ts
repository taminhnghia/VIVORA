import crypto from 'node:crypto';

export interface CancellationPolicyConfig {
  fullRefundHours: number;
  partialRefundHours: number;
  partialRefundPercent: number;
  noShowRefundPercent: number;
}

export interface BookingPolicyConfig {
  defaultPrepMinutes: number;
  defaultBufferMinutes: number;
  maxGuestsPerBooking: number;
  maxRecurringWeeks: number;
  allowWaitlist: boolean;
}

export interface CommissionPolicyConfig {
  defaultPlatformPercent: number;
  staffServicePercent: number;
  affiliatePercent: number;
}

export interface TaxPolicyConfig {
  vatPercent: number;
  pricesIncludeVat: boolean;
  configurableDisclaimer: boolean;
}

export interface LoyaltyPolicyConfig {
  vndPerPoint: number;
  expiryMonths: number;
  allowStackWithVoucher: boolean;
}

export interface RuntimeConfigValues {
  cancellationPolicy: CancellationPolicyConfig;
  bookingPolicy: BookingPolicyConfig;
  commissionPolicy: CommissionPolicyConfig;
  taxPolicy: TaxPolicyConfig;
  loyaltyPolicy: LoyaltyPolicyConfig;
}

export type DomainConfigRecord = Record<string, string | number | boolean>;

export interface ConfigRevisionEntry {
  revisionId: string;
  version: number;
  publishedAt: string;
  effectiveDate: string;
  actorId: string;
  note: string;
  values: RuntimeConfigValues;
  domainSettings: Record<string, DomainConfigRecord>;
}

export interface PolicySnapshot {
  snapshotId: string;
  capturedAt: string;
  revisionVersion: number;
  branchId: string | null;
  cancellationPolicy: CancellationPolicyConfig;
  bookingPolicy: BookingPolicyConfig;
  commissionPolicy: CommissionPolicyConfig;
  taxPolicy: TaxPolicyConfig;
  loyaltyPolicy: LoyaltyPolicyConfig;
}

export interface ConfigDomainEntry {
  key: string;
  label: string;
  group: 'organization' | 'operations' | 'finance' | 'loyalty' | 'templates' | 'education' | 'platform';
  affectsDownstream: boolean;
  requiredPermission: string;
  description: string;
  defaultSettings: DomainConfigRecord;
}

export const CONFIG_DOMAINS_35: ConfigDomainEntry[] = [
  { key: 'organization_profile', label: 'Organization Profile', group: 'organization', affectsDownstream: true, requiredPermission: 'org.manage', description: 'Legal name, business type, contact details & public summary.', defaultSettings: { legalName: 'AnVy Botanical Sanctuary', timezone: 'Asia/Ho_Chi_Minh', verifiedBadge: true } },
  { key: 'branches', label: 'Branches', group: 'organization', affectsDownstream: true, requiredPermission: 'branch.manage', description: 'Opening hours, holidays, timezone & geo coordinates.', defaultSettings: { defaultOpen: '09:00', defaultClose: '21:00', maxRooms: 12 } },
  { key: 'departments', label: 'Departments', group: 'organization', affectsDownstream: false, requiredPermission: 'org.manage', description: 'Front desk, treatment, retail, academy & operations teams.', defaultSettings: { autoAssignLead: true, maxDepartments: 10 } },
  { key: 'roles_permissions', label: 'Roles & Permissions', group: 'organization', affectsDownstream: true, requiredPermission: 'admin.masterdata', description: 'RBAC mapping across R01–R36 and E01–E16.', defaultSettings: { enforceLeastPrivilege: true, requireMfaForAdmin: true } },
  { key: 'staff_schedules', label: 'Staff Schedules', group: 'operations', affectsDownstream: true, requiredPermission: 'staff.manage', description: 'Shift hours, lunch breaks & leave calendars.', defaultSettings: { shiftHours: 8, lunchBreakMinutes: 60, allowShiftSwap: true } },
  { key: 'service_categories', label: 'Service Categories', group: 'operations', affectsDownstream: true, requiredPermission: 'service.manage', description: 'C01–C08 grouping & IND01–IND36 taxonomy mapping.', defaultSettings: { enforceTaxonomyCode: true, showDurationOnCard: true } },
  { key: 'service_pricing', label: 'Service Pricing', group: 'operations', affectsDownstream: true, requiredPermission: 'service.manage', description: 'Integer VND base rates, deposits & group tiers.', defaultSettings: { depositPercent: 20, currency: 'VND', integerRounding: true } },
  { key: 'product_categories', label: 'Product Categories', group: 'operations', affectsDownstream: false, requiredPermission: 'inventory.manage', description: 'Skincare, wellness, home-care & tool categorization.', defaultSettings: { showIngredientFilter: true, requireSkuPrefix: true } },
  { key: 'inventory', label: 'Inventory', group: 'operations', affectsDownstream: true, requiredPermission: 'inventory.manage', description: 'Low-stock alerts, reorder thresholds & batch tracking.', defaultSettings: { lowStockThreshold: 5, autoReorderAlert: true, allowBackorder: false } },
  { key: 'tax_configuration', label: 'Tax Configuration', group: 'finance', affectsDownstream: true, requiredPermission: 'finance.view', description: 'Configurable VAT rate & tax-inclusive display rules (not universal legal default).', defaultSettings: { vatPercent: 8, pricesIncludeVat: true, configurableOnly: true } },
  { key: 'payment_methods', label: 'Payment Methods', group: 'finance', affectsDownstream: true, requiredPermission: 'finance.view', description: 'PayOS/VietQR sandbox, cash-on-arrival & voucher tender.', defaultSettings: { payosSandboxEnabled: true, cashAtVenueEnabled: true, allowPartialDeposit: true } },
  { key: 'booking_policies', label: 'Booking Policies', group: 'operations', affectsDownstream: true, requiredPermission: 'booking.manage', description: 'Prep/cleanup buffers, max guests, recurring weeks & waitlist.', defaultSettings: { defaultPrepMinutes: 10, defaultBufferMinutes: 10, maxGuestsPerBooking: 6, maxRecurringWeeks: 12, allowWaitlist: true } },
  { key: 'cancellation_policies', label: 'Cancellation Policies', group: 'operations', affectsDownstream: true, requiredPermission: 'booking.manage', description: 'Full/partial refund cutoff windows & no-show rules.', defaultSettings: { fullRefundHours: 24, partialRefundHours: 4, partialRefundPercent: 50, noShowRefundPercent: 0 } },
  { key: 'commission_policies', label: 'Commission Policies', group: 'finance', affectsDownstream: true, requiredPermission: 'finance.view', description: 'Platform, staff & affiliate commission percentages.', defaultSettings: { defaultPlatformPercent: 8, staffServicePercent: 20, affiliatePercent: 5 } },
  { key: 'membership_tiers', label: 'Membership Tiers', group: 'loyalty', affectsDownstream: true, requiredPermission: 'promo.manage', description: 'Classic through Elite spend thresholds & multipliers.', defaultSettings: { silverThresholdVnd: 2000000, goldThresholdVnd: 8000000, eliteThresholdVnd: 20000000 } },
  { key: 'loyalty_rules', label: 'Loyalty Rules', group: 'loyalty', affectsDownstream: true, requiredPermission: 'promo.manage', description: 'VP earn ratio, expiry window & redemption guardrails.', defaultSettings: { vndPerPoint: 10000, expiryMonths: 12, allowStackWithVoucher: false } },
  { key: 'voucher_rules', label: 'Voucher Rules', group: 'loyalty', affectsDownstream: true, requiredPermission: 'promo.manage', description: 'Stacking limits, max cap & regulated service exclusions.', defaultSettings: { allowStacking: false, maxDiscountPercent: 40, blockRegulatedServices: true } },
  { key: 'referral_programs', label: 'Referral Programs', group: 'loyalty', affectsDownstream: false, requiredPermission: 'promo.manage', description: 'Double-sided referral bonus points & fraud guards.', defaultSettings: { referrerBonusVp: 200, refereeBonusVp: 100, requireFirstCompleted: true } },
  { key: 'notification_templates', label: 'Notification Templates', group: 'templates', affectsDownstream: false, requiredPermission: 'org.manage', description: 'In-app booking, reminder & loyalty alerts.', defaultSettings: { reminderLeadHours: 4, quietHoursStart: '22:00', enabled: true } },
  { key: 'email_templates', label: 'Email Templates', group: 'templates', affectsDownstream: false, requiredPermission: 'org.manage', description: 'Localized HTML confirmation & receipt copy.', defaultSettings: { includeIcsAttachment: true, senderDisplayName: 'VIVORA Sanctuary', enabled: true } },
  { key: 'sms_templates', label: 'SMS Templates', group: 'templates', affectsDownstream: false, requiredPermission: 'org.manage', description: 'Concise Vietnamese/localized reminder templates.', defaultSettings: { maxCharacters: 160, includeBranchPhone: true, enabled: true } },
  { key: 'invoice_templates', label: 'Invoice Templates', group: 'templates', affectsDownstream: false, requiredPermission: 'finance.view', description: 'Configurable VAT invoice layout, serial prefix & disclaimers.', defaultSettings: { serialPrefix: 'VIV-SBX', includeTaxBreakdown: true, demoWatermark: true } },
  { key: 'training_programs', label: 'Training Programs', group: 'education', affectsDownstream: true, requiredPermission: 'academy.manage', description: '8 VIVORA Academies & partner track definitions.', defaultSettings: { allowSelfEnroll: true, requirePracticalHours: true, maxCohortSize: 30 } },
  { key: 'assessment_rules', label: 'Assessment Rules', group: 'education', affectsDownstream: true, requiredPermission: 'assessment.grade', description: 'Minimum 70% quiz threshold & practical hours requirements.', defaultSettings: { passScorePercent: 70, maxAttempts: 3, randomizeQuestions: true } },
  { key: 'certificate_templates', label: 'Certificate Templates', group: 'education', affectsDownstream: true, requiredPermission: 'credential.issue', description: 'QR verification layout & demo-invalid banner rules.', defaultSettings: { includeQrCode: true, markDemoInvalid: true, expiryYears: 2 } },
  { key: 'feature_flags', label: 'Feature Flags', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.flags', description: 'V01–V20 & FC01–FC16 centralized governance toggles.', defaultSettings: { overrideCommercialInBuild: true, lockRegulatedCategories: true } },
  { key: 'workflow_settings', label: 'Workflow Settings', group: 'platform', affectsDownstream: false, requiredPermission: 'admin.overview', description: 'Booking, order & procurement status transitions.', defaultSettings: { autoConfirmPaidOrders: true, requireCheckInBeforeComplete: true } },
  { key: 'approval_rules', label: 'Approval Rules', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.verify', description: 'Merchant verification & high-value refund approvals.', defaultSettings: { highValueRefundThresholdVnd: 2000000, dualReviewRequired: true } },
  { key: 'languages', label: 'Languages', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.masterdata', description: '5 native locales: vi-VN, en, zh-CN, ja-JP, ko-KR.', defaultSettings: { defaultLocale: 'vi-VN', enableAllFiveLocales: true, strictFallbackWarning: true } },
  { key: 'branding', label: 'Branding', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.masterdata', description: 'VIVORA emerald/ivory/champagne palette, logo & favicon.', defaultSettings: { primaryColor: '#164B43', accentColor: '#8EAEA0', allowDarkTheme: true } },
  { key: 'seo', label: 'SEO', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.masterdata', description: 'Canonical URLs, OG thumbnails, sitemap & robots.txt.', defaultSettings: { allowIndexingInBuild: false, includeJsonLd: true, canonicalBase: 'https://vivora-asia.vercel.app' } },
  { key: 'map_settings', label: 'Map Settings', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.masterdata', description: 'MapLibre clustering, default city center & attribution.', defaultSettings: { defaultCity: 'TP. Hồ Chí Minh', clusterMarkers: true, showListFallback: true } },
  { key: 'integration_settings', label: 'Integration Settings', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.overview', description: 'External service readiness & simulation bindings.', defaultSettings: { useSimulationAdaptersInBuild: true, blockRealOutboundInBuild: true } },
  { key: 'privacy_policies', label: 'Privacy Policies', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.overview', description: 'Care-data separation, consent toggles & export rules.', defaultSettings: { separateCareDataFromCrm: true, requireExplicitFamilyConsent: true, retentionMonths: 24 } },
  { key: 'audit_settings', label: 'Audit Settings', group: 'platform', affectsDownstream: true, requiredPermission: 'admin.audit', description: 'Append-only audit trail retention & correlation IDs.', defaultSettings: { appendOnly: true, retainDays: 365, includeCorrelationId: true } },
];

export function createDefaultRuntimeConfig(): RuntimeConfigValues {
  return {
    cancellationPolicy: {
      fullRefundHours: 24,
      partialRefundHours: 4,
      partialRefundPercent: 50,
      noShowRefundPercent: 0,
    },
    bookingPolicy: {
      defaultPrepMinutes: 10,
      defaultBufferMinutes: 10,
      maxGuestsPerBooking: 6,
      maxRecurringWeeks: 12,
      allowWaitlist: true,
    },
    commissionPolicy: {
      defaultPlatformPercent: 8,
      staffServicePercent: 20,
      affiliatePercent: 5,
    },
    taxPolicy: {
      vatPercent: 8,
      pricesIncludeVat: true,
      configurableDisclaimer: true,
    },
    loyaltyPolicy: {
      vndPerPoint: 10_000,
      expiryMonths: 12,
      allowStackWithVoucher: false,
    },
  };
}

export function createDefaultDomainSettings(): Record<string, DomainConfigRecord> {
  const map: Record<string, DomainConfigRecord> = {};
  for (const dom of CONFIG_DOMAINS_35) {
    map[dom.key] = { ...dom.defaultSettings };
  }
  return map;
}

interface ScopedConfigRecord {
  published: RuntimeConfigValues;
  draft: RuntimeConfigValues;
  domainSettings: Record<string, DomainConfigRecord>;
  branchOverrides: Map<string, Partial<RuntimeConfigValues>>;
  revisions: ConfigRevisionEntry[];
  activeVersion: number;
}

const configByScope = new Map<string, ScopedConfigRecord>();

function getOrCreateScope(scopeKey = 'default'): ScopedConfigRecord {
  const key = scopeKey || 'default';
  let rec = configByScope.get(key);
  if (!rec) {
    const base = createDefaultRuntimeConfig();
    rec = {
      published: structuredClone(base),
      draft: structuredClone(base),
      domainSettings: createDefaultDomainSettings(),
      branchOverrides: new Map(),
      revisions: [],
      activeVersion: 1,
    };
    configByScope.set(key, rec);
  }
  return rec;
}

export function clearConfigScope(scopeKey: string): void {
  configByScope.delete(scopeKey || 'default');
}

function applySectionPatch(
  target: RuntimeConfigValues,
  section: keyof RuntimeConfigValues,
  patch: Record<string, unknown>
): void {
  if (section === 'cancellationPolicy') {
    const p = target.cancellationPolicy;
    const nextFull = typeof patch.fullRefundHours === 'number' ? Math.round(patch.fullRefundHours) : p.fullRefundHours;
    const nextPartial = typeof patch.partialRefundHours === 'number' ? Math.round(patch.partialRefundHours) : p.partialRefundHours;
    if (nextFull < 1 || nextFull > 168 || nextPartial < 0 || nextPartial > 168) {
      throw new Error('INVALID_CANCELLATION_HOURS');
    }
    if (nextPartial > nextFull) {
      throw new Error('INCONSISTENT_CANCELLATION_WINDOW');
    }
    p.fullRefundHours = nextFull;
    p.partialRefundHours = nextPartial;
    if (typeof patch.partialRefundPercent === 'number') p.partialRefundPercent = Math.max(0, Math.min(100, Math.round(patch.partialRefundPercent)));
    if (typeof patch.noShowRefundPercent === 'number') p.noShowRefundPercent = Math.max(0, Math.min(100, Math.round(patch.noShowRefundPercent)));
  } else if (section === 'bookingPolicy') {
    const p = target.bookingPolicy;
    if (typeof patch.defaultPrepMinutes === 'number') p.defaultPrepMinutes = Math.max(0, Math.min(60, Math.round(patch.defaultPrepMinutes)));
    if (typeof patch.defaultBufferMinutes === 'number') p.defaultBufferMinutes = Math.max(0, Math.min(60, Math.round(patch.defaultBufferMinutes)));
    if (typeof patch.maxGuestsPerBooking === 'number') p.maxGuestsPerBooking = Math.max(1, Math.min(20, Math.round(patch.maxGuestsPerBooking)));
    if (typeof patch.maxRecurringWeeks === 'number') p.maxRecurringWeeks = Math.max(1, Math.min(12, Math.round(patch.maxRecurringWeeks)));
    if (typeof patch.allowWaitlist === 'boolean') p.allowWaitlist = patch.allowWaitlist;
  } else if (section === 'commissionPolicy') {
    const p = target.commissionPolicy;
    if (typeof patch.defaultPlatformPercent === 'number') p.defaultPlatformPercent = Math.max(0, Math.min(40, Math.round(patch.defaultPlatformPercent)));
    if (typeof patch.staffServicePercent === 'number') p.staffServicePercent = Math.max(0, Math.min(70, Math.round(patch.staffServicePercent)));
    if (typeof patch.affiliatePercent === 'number') p.affiliatePercent = Math.max(0, Math.min(30, Math.round(patch.affiliatePercent)));
  } else if (section === 'taxPolicy') {
    const p = target.taxPolicy;
    if (typeof patch.vatPercent === 'number') p.vatPercent = Math.max(0, Math.min(20, Math.round(patch.vatPercent)));
    if (typeof patch.pricesIncludeVat === 'boolean') p.pricesIncludeVat = patch.pricesIncludeVat;
    p.configurableDisclaimer = true;
  } else if (section === 'loyaltyPolicy') {
    const p = target.loyaltyPolicy;
    if (typeof patch.vndPerPoint === 'number') p.vndPerPoint = Math.max(1000, Math.min(100_000, Math.round(patch.vndPerPoint)));
    if (typeof patch.expiryMonths === 'number') p.expiryMonths = Math.max(1, Math.min(60, Math.round(patch.expiryMonths)));
    if (typeof patch.allowStackWithVoucher === 'boolean') p.allowStackWithVoucher = patch.allowStackWithVoucher;
  }
}

export function getRuntimeConfig(scopeKey = 'default', branchId?: string | null): RuntimeConfigValues {
  const rec = getOrCreateScope(scopeKey);
  const base = structuredClone(rec.published);
  if (branchId && rec.branchOverrides.has(branchId)) {
    const override = rec.branchOverrides.get(branchId)!;
    if (override.cancellationPolicy) base.cancellationPolicy = { ...base.cancellationPolicy, ...override.cancellationPolicy };
    if (override.bookingPolicy) base.bookingPolicy = { ...base.bookingPolicy, ...override.bookingPolicy };
    if (override.commissionPolicy) base.commissionPolicy = { ...base.commissionPolicy, ...override.commissionPolicy };
    if (override.taxPolicy) base.taxPolicy = { ...base.taxPolicy, ...override.taxPolicy };
    if (override.loyaltyPolicy) base.loyaltyPolicy = { ...base.loyaltyPolicy, ...override.loyaltyPolicy };
  }
  return base;
}

export function getFullConfigState(scopeKey = 'default') {
  const rec = getOrCreateScope(scopeKey);
  const branchOverrides: Record<string, Partial<RuntimeConfigValues>> = {};
  for (const [bId, val] of rec.branchOverrides.entries()) {
    branchOverrides[bId] = val;
  }
  return {
    scopeKey: scopeKey || 'default',
    domainCount: CONFIG_DOMAINS_35.length,
    domains: CONFIG_DOMAINS_35,
    values: structuredClone(rec.published),
    draft: structuredClone(rec.draft),
    domainSettings: structuredClone(rec.domainSettings),
    branchOverrides,
    activeVersion: rec.activeVersion,
    revisions: rec.revisions.slice(0, 25),
    hasUnpublishedChanges: JSON.stringify(rec.published) !== JSON.stringify(rec.draft),
  };
}

export function updateRuntimeConfig(
  scopeKey: string,
  section: keyof RuntimeConfigValues,
  patch: Record<string, unknown>,
  options?: { mode?: 'publish' | 'draft'; branchId?: string | null; actorId?: string }
): RuntimeConfigValues {
  const rec = getOrCreateScope(scopeKey);
  if (options?.branchId) {
    const existing = rec.branchOverrides.get(options.branchId) || {};
    const merged = getRuntimeConfig(scopeKey, options.branchId);
    applySectionPatch(merged, section, patch);
    existing[section] = merged[section] as never;
    rec.branchOverrides.set(options.branchId, existing);
    return merged;
  }
  if (options?.mode === 'draft') {
    applySectionPatch(rec.draft, section, patch);
    return structuredClone(rec.draft);
  }
  applySectionPatch(rec.published, section, patch);
  rec.draft = structuredClone(rec.published);
  // Sync mirrored domain settings
  const mapDomain: Record<keyof RuntimeConfigValues, string> = {
    cancellationPolicy: 'cancellation_policies',
    bookingPolicy: 'booking_policies',
    commissionPolicy: 'commission_policies',
    taxPolicy: 'tax_configuration',
    loyaltyPolicy: 'loyalty_rules',
  };
  rec.domainSettings[mapDomain[section]] = { ...rec.published[section] } as unknown as DomainConfigRecord;
  return structuredClone(rec.published);
}

export function updateDomainConfig(
  scopeKey: string,
  domainKey: string,
  patch: Record<string, unknown>
): DomainConfigRecord {
  const def = CONFIG_DOMAINS_35.find((d) => d.key === domainKey);
  if (!def) throw new Error('DOMAIN_NOT_FOUND');
  const rec = getOrCreateScope(scopeKey);
  const current = { ...(rec.domainSettings[domainKey] || def.defaultSettings) };
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in def.defaultSettings)) continue;
    const expectedType = typeof def.defaultSettings[k];
    if (expectedType === 'number' && typeof v === 'number' && Number.isFinite(v)) {
      current[k] = Math.round(v * 100) / 100;
    } else if (expectedType === 'boolean' && typeof v === 'boolean') {
      current[k] = v;
    } else if (expectedType === 'string' && typeof v === 'string') {
      current[k] = v.slice(0, 200);
    }
  }
  rec.domainSettings[domainKey] = current;

  // Keep linked RuntimeConfigValues synchronized
  if (domainKey === 'cancellation_policies') applySectionPatch(rec.published, 'cancellationPolicy', current);
  if (domainKey === 'booking_policies') applySectionPatch(rec.published, 'bookingPolicy', current);
  if (domainKey === 'commission_policies') applySectionPatch(rec.published, 'commissionPolicy', current);
  if (domainKey === 'tax_configuration') applySectionPatch(rec.published, 'taxPolicy', current);
  if (domainKey === 'loyalty_rules') applySectionPatch(rec.published, 'loyaltyPolicy', current);
  rec.draft = structuredClone(rec.published);
  return { ...current };
}

export function publishDraftConfig(params: {
  scopeKey: string;
  actorId: string;
  effectiveDate?: string;
  note?: string;
}): ConfigRevisionEntry {
  const rec = getOrCreateScope(params.scopeKey);
  // Push current published snapshot into revision history before replacing
  rec.activeVersion += 1;
  rec.published = structuredClone(rec.draft);
  const entry: ConfigRevisionEntry = {
    revisionId: `rev_${crypto.randomUUID().slice(0, 8)}`,
    version: rec.activeVersion,
    publishedAt: new Date().toISOString(),
    effectiveDate: params.effectiveDate || new Date().toISOString().slice(0, 10),
    actorId: params.actorId,
    note: params.note || `Published revision v${rec.activeVersion}`,
    values: structuredClone(rec.published),
    domainSettings: structuredClone(rec.domainSettings),
  };
  rec.revisions.unshift(entry);
  if (rec.revisions.length > 50) rec.revisions.length = 50;
  return entry;
}

export function restoreConfigRevision(scopeKey: string, revisionId: string): ConfigRevisionEntry {
  const rec = getOrCreateScope(scopeKey);
  const found = rec.revisions.find((r) => r.revisionId === revisionId);
  if (!found) throw new Error('REVISION_NOT_FOUND');
  rec.published = structuredClone(found.values);
  rec.draft = structuredClone(found.values);
  rec.domainSettings = structuredClone(found.domainSettings);
  rec.activeVersion = found.version;
  return found;
}

export function capturePolicySnapshot(scopeKey = 'default', branchId?: string | null): PolicySnapshot {
  const rec = getOrCreateScope(scopeKey);
  const effective = getRuntimeConfig(scopeKey, branchId);
  return {
    snapshotId: `psn_${crypto.randomUUID().slice(0, 8)}`,
    capturedAt: new Date().toISOString(),
    revisionVersion: rec.activeVersion,
    branchId: branchId ?? null,
    cancellationPolicy: { ...effective.cancellationPolicy },
    bookingPolicy: { ...effective.bookingPolicy },
    commissionPolicy: { ...effective.commissionPolicy },
    taxPolicy: { ...effective.taxPolicy },
    loyaltyPolicy: { ...effective.loyaltyPolicy },
  };
}

export function resetRuntimeConfig(scopeKey = 'default'): RuntimeConfigValues {
  const fresh = createDefaultRuntimeConfig();
  configByScope.set(scopeKey || 'default', {
    published: structuredClone(fresh),
    draft: structuredClone(fresh),
    domainSettings: createDefaultDomainSettings(),
    branchOverrides: new Map(),
    revisions: [],
    activeVersion: 1,
  });
  return fresh;
}
