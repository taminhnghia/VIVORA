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

export interface ConfigDomainEntry {
  key: string;
  label: string;
  group: 'organization' | 'operations' | 'finance' | 'loyalty' | 'templates' | 'education' | 'platform';
  affectsDownstream: boolean;
  description: string;
}

export const CONFIG_DOMAINS_35: ConfigDomainEntry[] = [
  { key: 'organization_profile', label: 'Organization Profile', group: 'organization', affectsDownstream: true, description: 'Legal name, business type, contact details & public summary.' },
  { key: 'branches', label: 'Branches', group: 'organization', affectsDownstream: true, description: 'Opening hours, holidays, timezone & geo coordinates.' },
  { key: 'departments', label: 'Departments', group: 'organization', affectsDownstream: false, description: 'Front desk, treatment, retail, academy & operations teams.' },
  { key: 'roles_permissions', label: 'Roles & Permissions', group: 'organization', affectsDownstream: true, description: 'RBAC mapping across R01–R36 and E01–E16.' },
  { key: 'staff_schedules', label: 'Staff Schedules', group: 'operations', affectsDownstream: true, description: 'Shift hours, lunch breaks & leave calendars.' },
  { key: 'service_categories', label: 'Service Categories', group: 'operations', affectsDownstream: true, description: 'C01–C08 grouping & IND01–IND36 taxonomy mapping.' },
  { key: 'service_pricing', label: 'Service Pricing', group: 'operations', affectsDownstream: true, description: 'Integer VND base rates, deposits & group tiers.' },
  { key: 'product_categories', label: 'Product Categories', group: 'operations', affectsDownstream: false, description: 'Skincare, wellness, home-care & tool categorization.' },
  { key: 'inventory', label: 'Inventory', group: 'operations', affectsDownstream: true, description: 'Low-stock alerts, reorder thresholds & batch tracking.' },
  { key: 'tax_configuration', label: 'Tax Configuration', group: 'finance', affectsDownstream: true, description: 'VAT rate & tax-inclusive integer VND display rules.' },
  { key: 'payment_methods', label: 'Payment Methods', group: 'finance', affectsDownstream: true, description: 'PayOS/VietQR sandbox, cash-on-arrival & voucher tender.' },
  { key: 'booking_policies', label: 'Booking Policies', group: 'operations', affectsDownstream: true, description: 'Prep/cleanup buffers, max guests, recurring weeks & waitlist.' },
  { key: 'cancellation_policies', label: 'Cancellation Policies', group: 'operations', affectsDownstream: true, description: 'Full/partial refund cutoff windows & no-show rules.' },
  { key: 'commission_policies', label: 'Commission Policies', group: 'finance', affectsDownstream: true, description: 'Platform, staff & affiliate commission percentages.' },
  { key: 'membership_tiers', label: 'Membership Tiers', group: 'loyalty', affectsDownstream: true, description: 'Classic through Elite spend thresholds & multipliers.' },
  { key: 'loyalty_rules', label: 'Loyalty Rules', group: 'loyalty', affectsDownstream: true, description: 'VP earn ratio, expiry window & redemption guardrails.' },
  { key: 'voucher_rules', label: 'Voucher Rules', group: 'loyalty', affectsDownstream: true, description: 'Stacking limits, max cap & regulated service exclusions.' },
  { key: 'referral_programs', label: 'Referral Programs', group: 'loyalty', affectsDownstream: false, description: 'Double-sided referral bonus points & fraud guards.' },
  { key: 'notification_templates', label: 'Notification Templates', group: 'templates', affectsDownstream: false, description: 'In-app booking, reminder & loyalty alerts.' },
  { key: 'email_templates', label: 'Email Templates', group: 'templates', affectsDownstream: false, description: 'Localized HTML confirmation & receipt copy.' },
  { key: 'sms_templates', label: 'SMS Templates', group: 'templates', affectsDownstream: false, description: 'Concise Vietnamese/localized reminder templates.' },
  { key: 'invoice_templates', label: 'Invoice Templates', group: 'templates', affectsDownstream: false, description: 'VAT invoice layout, serial prefix & footer disclaimers.' },
  { key: 'training_programs', label: 'Training Programs', group: 'education', affectsDownstream: true, description: '8 VIVORA Academies & partner track definitions.' },
  { key: 'assessment_rules', label: 'Assessment Rules', group: 'education', affectsDownstream: true, description: 'Minimum 70% quiz threshold & practical hours requirements.' },
  { key: 'certificate_templates', label: 'Certificate Templates', group: 'education', affectsDownstream: true, description: 'QR verification layout & demo-invalid banner rules.' },
  { key: 'feature_flags', label: 'Feature Flags', group: 'platform', affectsDownstream: true, description: 'V01–V20 & FC01–FC16 centralized governance toggles.' },
  { key: 'workflow_settings', label: 'Workflow Settings', group: 'platform', affectsDownstream: false, description: 'Booking, order & procurement status transitions.' },
  { key: 'approval_rules', label: 'Approval Rules', group: 'platform', affectsDownstream: true, description: 'Merchant verification & high-value refund approvals.' },
  { key: 'languages', label: 'Languages', group: 'platform', affectsDownstream: true, description: '5 native locales: vi-VN, en, zh-CN, ja-JP, ko-KR.' },
  { key: 'branding', label: 'Branding', group: 'platform', affectsDownstream: true, description: 'VIVORA emerald/ivory/champagne palette, logo & favicon.' },
  { key: 'seo', label: 'SEO', group: 'platform', affectsDownstream: true, description: 'Canonical URLs, OG thumbnails, sitemap & robots.txt.' },
  { key: 'map_settings', label: 'Map Settings', group: 'platform', affectsDownstream: true, description: 'MapLibre clustering, default city center & attribution.' },
  { key: 'integration_settings', label: 'Integration Settings', group: 'platform', affectsDownstream: true, description: '9 external services readiness & simulation bindings.' },
  { key: 'privacy_policies', label: 'Privacy Policies', group: 'platform', affectsDownstream: true, description: 'Care-data separation, consent toggles & export rules.' },
  { key: 'audit_settings', label: 'Audit Settings', group: 'platform', affectsDownstream: true, description: 'Append-only audit trail retention & correlation IDs.' },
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
    },
    loyaltyPolicy: {
      vndPerPoint: 10_000,
      expiryMonths: 12,
      allowStackWithVoucher: false,
    },
  };
}

const configByScope = new Map<string, RuntimeConfigValues>();

export function getRuntimeConfig(scopeKey = 'default'): RuntimeConfigValues {
  let existing = configByScope.get(scopeKey);
  if (!existing) {
    existing = createDefaultRuntimeConfig();
    configByScope.set(scopeKey, existing);
  }
  return existing;
}

export function updateRuntimeConfig(
  scopeKey: string,
  section: keyof RuntimeConfigValues,
  patch: Record<string, unknown>
): RuntimeConfigValues {
  const current = getRuntimeConfig(scopeKey);
  if (section === 'cancellationPolicy') {
    const p = current.cancellationPolicy;
    if (typeof patch.fullRefundHours === 'number') p.fullRefundHours = Math.max(1, Math.min(168, Math.round(patch.fullRefundHours)));
    if (typeof patch.partialRefundHours === 'number') p.partialRefundHours = Math.max(0, Math.min(p.fullRefundHours, Math.round(patch.partialRefundHours)));
    if (typeof patch.partialRefundPercent === 'number') p.partialRefundPercent = Math.max(0, Math.min(100, Math.round(patch.partialRefundPercent)));
    if (typeof patch.noShowRefundPercent === 'number') p.noShowRefundPercent = Math.max(0, Math.min(100, Math.round(patch.noShowRefundPercent)));
  } else if (section === 'bookingPolicy') {
    const p = current.bookingPolicy;
    if (typeof patch.defaultPrepMinutes === 'number') p.defaultPrepMinutes = Math.max(0, Math.min(60, Math.round(patch.defaultPrepMinutes)));
    if (typeof patch.defaultBufferMinutes === 'number') p.defaultBufferMinutes = Math.max(0, Math.min(60, Math.round(patch.defaultBufferMinutes)));
    if (typeof patch.maxGuestsPerBooking === 'number') p.maxGuestsPerBooking = Math.max(1, Math.min(20, Math.round(patch.maxGuestsPerBooking)));
    if (typeof patch.maxRecurringWeeks === 'number') p.maxRecurringWeeks = Math.max(1, Math.min(12, Math.round(patch.maxRecurringWeeks)));
    if (typeof patch.allowWaitlist === 'boolean') p.allowWaitlist = patch.allowWaitlist;
  } else if (section === 'commissionPolicy') {
    const p = current.commissionPolicy;
    if (typeof patch.defaultPlatformPercent === 'number') p.defaultPlatformPercent = Math.max(0, Math.min(40, Math.round(patch.defaultPlatformPercent)));
    if (typeof patch.staffServicePercent === 'number') p.staffServicePercent = Math.max(0, Math.min(70, Math.round(patch.staffServicePercent)));
    if (typeof patch.affiliatePercent === 'number') p.affiliatePercent = Math.max(0, Math.min(30, Math.round(patch.affiliatePercent)));
  } else if (section === 'taxPolicy') {
    const p = current.taxPolicy;
    if (typeof patch.vatPercent === 'number') p.vatPercent = Math.max(0, Math.min(20, Math.round(patch.vatPercent)));
    if (typeof patch.pricesIncludeVat === 'boolean') p.pricesIncludeVat = patch.pricesIncludeVat;
  } else if (section === 'loyaltyPolicy') {
    const p = current.loyaltyPolicy;
    if (typeof patch.vndPerPoint === 'number') p.vndPerPoint = Math.max(1000, Math.min(100_000, Math.round(patch.vndPerPoint)));
    if (typeof patch.expiryMonths === 'number') p.expiryMonths = Math.max(1, Math.min(60, Math.round(patch.expiryMonths)));
    if (typeof patch.allowStackWithVoucher === 'boolean') p.allowStackWithVoucher = patch.allowStackWithVoucher;
  }
  return current;
}

export function resetRuntimeConfig(scopeKey = 'default'): RuntimeConfigValues {
  const fresh = createDefaultRuntimeConfig();
  configByScope.set(scopeKey, fresh);
  return fresh;
}
