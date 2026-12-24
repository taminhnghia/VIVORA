import type { AppMode } from '../src/shared/types.ts';

export type FeatureImplementationStatus =
  | 'fully_functional'
  | 'partially_functional'
  | 'sandbox_only'
  | 'configuration_required'
  | 'compliance_gated'
  | 'not_implemented';

export type CommercialEntitlement = 'free' | 'paid_plan' | 'enterprise' | 'pass_addon';

export interface FeatureControlDef {
  id: string;
  key: string;
  module: string;
  name: Record<'vi-VN' | 'en' | 'zh-CN' | 'ja-JP' | 'ko-KR', string>;
  implementationStatus: FeatureImplementationStatus;
  commercialEntitlement: CommercialEntitlement;
  subscriptionRestricted: boolean;
  requiresPermission: string | null;
  allowedModes: AppMode[];
  integrationReady: boolean;
  complianceGated: boolean;
  note: string;
}

export interface FeatureEvaluation {
  id: string;
  key: string;
  enabled: boolean;
  reason:
    | 'allowed'
    | 'build_entitlement_override'
    | 'environment_blocked'
    | 'compliance_gated'
    | 'permission_denied'
    | 'not_implemented'
    | 'configuration_required'
    | 'subscription_required';
  implementationStatus: FeatureImplementationStatus;
  commercialEntitlement: CommercialEntitlement;
  complianceGated: boolean;
  integrationReady: boolean;
}

export interface EnvironmentPolicy {
  mode: AppMode;
  label: string;
  overrideCommercialEntitlements: boolean;
  disableSubscriptionWalls: boolean;
  disableUsageQuotas: boolean;
  allowTestPersonaSwitch: boolean;
  allowTestDataGenerator: boolean;
  allowDatasetReset: boolean;
  paymentMode: 'sandbox' | 'disabled_pending_verification';
  outboundNotificationMode: 'disabled';
  searchEngineIndexing: boolean;
  requireZeroSampleTransactions: boolean;
}

export const ENV_POLICY_MATRIX: Record<AppMode, EnvironmentPolicy> = {
  build: {
    mode: 'build',
    label: 'BUILD (Full Feature Access · Sandbox)',
    overrideCommercialEntitlements: true,
    disableSubscriptionWalls: true,
    disableUsageQuotas: true,
    allowTestPersonaSwitch: true,
    allowTestDataGenerator: true,
    allowDatasetReset: true,
    paymentMode: 'sandbox',
    outboundNotificationMode: 'disabled',
    searchEngineIndexing: false,
    requireZeroSampleTransactions: false,
  },
  demo: {
    mode: 'demo',
    label: 'DEMO (Curated Presentation · Isolated)',
    overrideCommercialEntitlements: true,
    disableSubscriptionWalls: true,
    disableUsageQuotas: false,
    allowTestPersonaSwitch: true,
    allowTestDataGenerator: false,
    allowDatasetReset: true,
    paymentMode: 'sandbox',
    outboundNotificationMode: 'disabled',
    searchEngineIndexing: false,
    requireZeroSampleTransactions: false,
  },
  official: {
    mode: 'official',
    label: 'OFFICIAL (Commercial · Zero-Seed Bootstrap)',
    overrideCommercialEntitlements: false,
    disableSubscriptionWalls: false,
    disableUsageQuotas: false,
    allowTestPersonaSwitch: false,
    allowTestDataGenerator: false,
    allowDatasetReset: false,
    paymentMode: 'disabled_pending_verification',
    outboundNotificationMode: 'disabled',
    searchEngineIndexing: true,
    requireZeroSampleTransactions: true,
  },
};

export const FEATURE_CONTROL_REGISTRY: FeatureControlDef[] = [
  {
    id: 'FC01',
    key: 'marketplace_discovery',
    module: 'consumer',
    name: { 'vi-VN': 'Khám phá & Danh mục C01–C08', en: 'Discovery & C01–C08 Categories', 'zh-CN': '探索与8大分类', 'ja-JP': '探索・C01〜C08カテゴリ', 'ko-KR': '탐색 및 C01–C08 카테고리' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Maps all 36 IND codes into 8 simplified groups.',
  },
  {
    id: 'FC02',
    key: 'service_booking',
    module: 'consumer',
    name: { 'vi-VN': 'Đặt lịch & chống trùng lịch', en: 'Service Booking & Conflict Guard', 'zh-CN': '预约与防冲突', 'ja-JP': '予約・重複防止', 'ko-KR': '예약 및 중복 방지' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: '3-step booking flow with server-side slot overlap check.',
  },
  {
    id: 'FC03',
    key: 'commerce_cart_orders',
    module: 'commerce',
    name: { 'vi-VN': 'Giỏ hàng & Đơn hàng (Sandbox)', en: 'Commerce Cart & Orders (Sandbox)', 'zh-CN': '商城购物车与订单（沙箱）', 'ja-JP': 'カート・注文（サンドボックス）', 'ko-KR': '장바구니 및 주문(샌드박스)' },
    implementationStatus: 'sandbox_only',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: false,
    complianceGated: false,
    note: 'Payment gateway settlement remains sandbox until live PayOS credentials are verified.',
  },
  {
    id: 'FC04',
    key: 'promotions_engine',
    module: 'marketing',
    name: { 'vi-VN': 'Động cơ khuyến mãi P01–P40', en: 'Promotions Engine P01–P40', 'zh-CN': '促销引擎 P01–P40', 'ja-JP': 'プロモーション P01〜P40', 'ko-KR': '프로모션 엔진 P01–P40' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'paid_plan',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Server-authoritative integer VND calculation; blocks regulated items.',
  },
  {
    id: 'FC05',
    key: 'loyalty_membership_tiers',
    module: 'loyalty',
    name: { 'vi-VN': 'Điểm thưởng & 6 hạng thành viên', en: 'Loyalty Ledger & 6 Membership Tiers', 'zh-CN': '积分账本与6级会员', 'ja-JP': 'ポイント台帳・6段階会員', 'ko-KR': '포인트 원장 및 6개 등급' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'paid_plan',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Append-only idempotent ledger across Classic–Elite.',
  },
  {
    id: 'FC06',
    key: 'subscription_passes',
    module: 'commerce',
    name: { 'vi-VN': '6 gói Subscription Pass', en: '6 Subscription Passes', 'zh-CN': '6款订阅通行证', 'ja-JP': '6種のサブスクパス', 'ko-KR': '6종 구독 패스' },
    implementationStatus: 'sandbox_only',
    commercialEntitlement: 'pass_addon',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo'],
    integrationReady: false,
    complianceGated: true,
    note: 'Unlocked for inspection in Build/Demo; gated in Official until commercial pricing approval.',
  },
  {
    id: 'FC07',
    key: 'mylife_360',
    module: 'consumer',
    name: { 'vi-VN': 'My Life 360 & Quyền riêng tư', en: 'My Life 360 & Privacy Controls', 'zh-CN': 'My Life 360 与隐私控制', 'ja-JP': 'My Life 360・プライバシー', 'ko-KR': 'My Life 360 및 개인정보' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Care routines, saved items, family delegation, and consent toggles.',
  },
  {
    id: 'FC08',
    key: 'academy_lms_qr',
    module: 'education',
    name: { 'vi-VN': 'Học viện, LMS & QR chuẩn ISO', en: 'Academy, LMS & ISO QR Credentials', 'zh-CN': '学院、LMS与ISO二维码证书', 'ja-JP': 'アカデミー・LMS・ISO QR資格', 'ko-KR': '아카데미, LMS 및 ISO QR 자격' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'enterprise',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Real machine-readable QR verification links; synthetic demo certificates flagged invalid for licensing.',
  },
  {
    id: 'FC09',
    key: 'business_os',
    module: 'business',
    name: { 'vi-VN': 'Business OS (5 nhóm vận hành)', en: 'Business OS (5 Operation Groups)', 'zh-CN': '商家工作台 Business OS', 'ja-JP': 'Business OS（5グループ）', 'ko-KR': 'Business OS(5개 그룹)' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'paid_plan',
    subscriptionRestricted: true,
    requiresPermission: 'business.overview',
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Unlocked for testing in Build mode; still enforces RBAC and tenant isolation.',
  },
  {
    id: 'FC10',
    key: 'training_os',
    module: 'education',
    name: { 'vi-VN': 'Training OS (Quản trị đào tạo)', en: 'Training OS (Academic Operations)', 'zh-CN': '教务系统 Training OS', 'ja-JP': 'Training OS（教務管理）', 'ko-KR': 'Training OS(학사 운영)' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'enterprise',
    subscriptionRestricted: true,
    requiresPermission: 'training.manage',
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: true,
    complianceGated: false,
    note: 'Requires completion + passed assessment before credential issuance.',
  },
  {
    id: 'FC11',
    key: 'ai_concierge',
    module: 'ai',
    name: { 'vi-VN': 'AI Concierge (Gemini + Fallback)', en: 'AI Concierge (Gemini + Fallback)', 'zh-CN': 'AI礼宾（Gemini+兜底）', 'ja-JP': 'AIコンシェルジュ', 'ko-KR': 'AI 컨시어지' },
    implementationStatus: 'partially_functional',
    commercialEntitlement: 'paid_plan',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: false,
    complianceGated: false,
    note: 'Uses server-side Gemini key when configured; deterministic guided fallback otherwise.',
  },
  {
    id: 'FC12',
    key: 'clinical_healthcare_booking',
    module: 'healthcare',
    name: { 'vi-VN': 'Y tế & Da liễu lâm sàng', en: 'Clinical Healthcare & Dermatology', 'zh-CN': '临床医疗与皮肤科', 'ja-JP': '臨床医療・皮膚科', 'ko-KR': '임상 의료 및 피부과' },
    implementationStatus: 'compliance_gated',
    commercialEntitlement: 'enterprise',
    subscriptionRestricted: true,
    requiresPermission: null,
    allowedModes: ['build', 'demo'],
    integrationReady: false,
    complianceGated: true,
    note: 'Always compliance-gated; Build mode may display synthetic simulations only, never real clinical services.',
  },
  {
    id: 'FC13',
    key: 'live_payment_settlement',
    module: 'payments',
    name: { 'vi-VN': 'Thanh toán thật (PayOS / VietQR)', en: 'Live Payment Settlement (PayOS)', 'zh-CN': '实盘支付结算（PayOS）', 'ja-JP': '実決済（PayOS）', 'ko-KR': '실결제 정산(PayOS)' },
    implementationStatus: 'configuration_required',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: 'admin.overview',
    allowedModes: ['official'],
    integrationReady: false,
    complianceGated: true,
    note: 'Disabled in Build and Demo. Requires verified merchant keys and webhook signing before Official activation.',
  },
  {
    id: 'FC14',
    key: 'outbound_notifications',
    module: 'notifications',
    name: { 'vi-VN': 'Gửi Email / SMS / Zalo thực', en: 'Live Email / SMS / Zalo Outbound', 'zh-CN': '真实邮件/短信/Zalo发送', 'ja-JP': '実メール・SMS・Zalo通知', 'ko-KR': '실제 이메일/SMS/Zalo 발송' },
    implementationStatus: 'configuration_required',
    commercialEntitlement: 'paid_plan',
    subscriptionRestricted: false,
    requiresPermission: 'admin.overview',
    allowedModes: ['official'],
    integrationReady: false,
    complianceGated: false,
    note: 'Strictly disabled in Build and Demo to prevent accidental outbound messages.',
  },
  {
    id: 'FC15',
    key: 'test_data_control_center',
    module: 'platform',
    name: { 'vi-VN': 'Trung tâm dữ liệu kiểm thử', en: 'Test Data Control Center', 'zh-CN': '测试数据控制中心', 'ja-JP': 'テストデータ管理センター', 'ko-KR': '테스트 데이터 제어 센터' },
    implementationStatus: 'fully_functional',
    commercialEntitlement: 'enterprise',
    subscriptionRestricted: false,
    requiresPermission: 'admin.overview',
    allowedModes: ['build', 'demo'],
    integrationReady: true,
    complianceGated: false,
    note: 'Strictly blocked in Official mode to protect real customer databases.',
  },
  {
    id: 'FC16',
    key: 'supabase_persistent_repo',
    module: 'infrastructure',
    name: { 'vi-VN': 'Lưu trữ bền vững Supabase/PostgreSQL', en: 'Supabase/PostgreSQL Persistence', 'zh-CN': 'Supabase/PostgreSQL 持久化', 'ja-JP': 'Supabase/PostgreSQL 永続化', 'ko-KR': 'Supabase/PostgreSQL 영속 저장' },
    implementationStatus: 'configuration_required',
    commercialEntitlement: 'free',
    subscriptionRestricted: false,
    requiresPermission: 'admin.overview',
    allowedModes: ['build', 'demo', 'official'],
    integrationReady: false,
    complianceGated: false,
    note: 'Migrations 001–003 ready; runtime uses explicit sandbox in-memory store until SUPABASE_URL + service role key are attached.',
  },
];

/**
 * Evaluates a feature strictly separating implementation status, commercial entitlement,
 * compliance gates, environment limits, and user authorization.
 * BUILD mode overrides commercial/subscription restrictions ONLY.
 */
export function evaluateFeatureControl(
  feature: FeatureControlDef,
  ctx: {
    appMode: AppMode;
    userPermissions?: Set<string>;
    hasActivePaidPlan?: boolean;
  }
): FeatureEvaluation {
  const policy = ENV_POLICY_MATRIX[ctx.appMode];

  if (feature.implementationStatus === 'not_implemented') {
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'not_implemented',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: feature.complianceGated,
      integrationReady: feature.integrationReady,
    };
  }

  if (feature.complianceGated) {
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'compliance_gated',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: true,
      integrationReady: feature.integrationReady,
    };
  }

  if (!feature.allowedModes.includes(ctx.appMode)) {
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'environment_blocked',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: feature.complianceGated,
      integrationReady: feature.integrationReady,
    };
  }

  if (feature.requiresPermission && !ctx.userPermissions?.has(feature.requiresPermission)) {
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'permission_denied',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: feature.complianceGated,
      integrationReady: feature.integrationReady,
    };
  }

  if (feature.implementationStatus === 'configuration_required' && !feature.integrationReady) {
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'configuration_required',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: feature.complianceGated,
      integrationReady: false,
    };
  }

  if (feature.subscriptionRestricted && !ctx.hasActivePaidPlan) {
    if (policy.overrideCommercialEntitlements && policy.disableSubscriptionWalls) {
      return {
        id: feature.id,
        key: feature.key,
        enabled: true,
        reason: 'build_entitlement_override',
        implementationStatus: feature.implementationStatus,
        commercialEntitlement: feature.commercialEntitlement,
        complianceGated: feature.complianceGated,
        integrationReady: feature.integrationReady,
      };
    }
    return {
      id: feature.id,
      key: feature.key,
      enabled: false,
      reason: 'subscription_required',
      implementationStatus: feature.implementationStatus,
      commercialEntitlement: feature.commercialEntitlement,
      complianceGated: feature.complianceGated,
      integrationReady: feature.integrationReady,
    };
  }

  return {
    id: feature.id,
    key: feature.key,
    enabled: true,
    reason: 'allowed',
    implementationStatus: feature.implementationStatus,
    commercialEntitlement: feature.commercialEntitlement,
    complianceGated: feature.complianceGated,
    integrationReady: feature.integrationReady,
  };
}

export function evaluateAllFeatures(ctx: {
  appMode: AppMode;
  userPermissions?: Set<string>;
  hasActivePaidPlan?: boolean;
}): FeatureEvaluation[] {
  return FEATURE_CONTROL_REGISTRY.map((f) => evaluateFeatureControl(f, ctx));
}
