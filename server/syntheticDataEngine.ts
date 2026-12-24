import { EDUCATION_FEATURE_FLAGS, FEATURE_FLAGS_20, INDUSTRIES_36 } from '../src/shared/masterData.ts';
import type { AppMode, Appointment, Branch, CustomerRecord, Locale, OrderRecord, Organization, ProductItem, Professional, ServiceItem } from '../src/shared/types.ts';
import { createSeedDataset, type AppDataset } from './seed.ts';

import { deterministicBranchCoord, VN_GEO_MARKETS } from '../src/shared/geoData.ts';

export type DatasetSizePreset = 'small' | 'standard' | 'large' | 'presentation_demo' | 'ultra';

export interface DatasetPresetTarget {
  organizations: number;
  branches: number;
  professionals: number;
  customers: number;
  services: number;
  products: number;
  appointments: number;
  orders: number;
  reviews: number;
  courses: number;
  lessons?: number;
  jobListings?: number;
  promotions: number;
  vouchers?: number;
  loyaltyTransactions?: number;
  articles?: number;
  communityEvents?: number;
  carePrograms?: number;
  brands?: number;
  suppliers: number;
  partners: number;
  historyMonths: number;
}

export const DATASET_PRESETS: Record<DatasetSizePreset, DatasetPresetTarget> = {
  small: {
    organizations: 4,
    branches: 6,
    professionals: 8,
    customers: 12,
    services: 10,
    products: 8,
    appointments: 20,
    orders: 12,
    reviews: 10,
    courses: 6,
    promotions: 10,
    suppliers: 3,
    partners: 6,
    historyMonths: 3,
  },
  presentation_demo: {
    organizations: 24,
    branches: 40,
    professionals: 96,
    customers: 240,
    services: 120,
    products: 160,
    appointments: 480,
    orders: 320,
    reviews: 200,
    courses: 24,
    lessons: 180,
    jobListings: 60,
    promotions: 40,
    vouchers: 400,
    loyaltyTransactions: 1_200,
    articles: 40,
    communityEvents: 24,
    carePrograms: 18,
    brands: 30,
    suppliers: 12,
    partners: 36,
    historyMonths: 12,
  },
  standard: {
    organizations: 48,
    branches: 96,
    professionals: 240,
    customers: 600,
    services: 300,
    products: 400,
    appointments: 1_200,
    orders: 800,
    reviews: 400,
    courses: 40,
    promotions: 36,
    suppliers: 20,
    partners: 60,
    historyMonths: 12,
  },
  large: {
    organizations: 300,
    branches: 500,
    professionals: 2_000,
    customers: 10_000,
    services: 5_000,
    products: 8_000,
    appointments: 50_000,
    orders: 30_000,
    reviews: 20_000,
    courses: 200,
    promotions: 150,
    suppliers: 100,
    partners: 500,
    historyMonths: 24,
  },
  ultra: {
    organizations: 1_000,
    branches: 2_500,
    professionals: 10_000,
    customers: 100_000,
    services: 20_000,
    products: 50_000,
    appointments: 500_000,
    orders: 300_000,
    reviews: 150_000,
    courses: 1_000,
    lessons: 10_000,
    jobListings: 5_000,
    promotions: 2_000,
    vouchers: 100_000,
    loyaltyTransactions: 1_000_000,
    articles: 2_000,
    communityEvents: 1_000,
    carePrograms: 1_000,
    brands: 1_000,
    suppliers: 2_000,
    partners: 2_000,
    historyMonths: 36,
  },
};

export interface UltraBatchJob {
  batchId: string;
  preset: DatasetSizePreset;
  seedNumber: number;
  status: 'queued' | 'running' | 'completed' | 'cancelled' | 'failed';
  progressPct: number;
  targetCounts: DatasetPresetTarget;
  generatedRows: number;
  startedAt: string;
  updatedAt: string;
  note: string;
}

const ultraBatchJobs = new Map<string, UltraBatchJob>();

export function createUltraBatchPlan(seedNumber = 20260501): UltraBatchJob {
  const batchId = `batch_ultra_${seedNumber}_${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const job: UltraBatchJob = {
    batchId,
    preset: 'ultra',
    seedNumber,
    status: 'queued',
    progressPct: 0,
    targetCounts: DATASET_PRESETS.ultra,
    generatedRows: 0,
    startedAt: now,
    updatedAt: now,
    note: 'Queued for asynchronous batch execution (requires attached Supabase/PostgreSQL for 1M+ row persistence; sandbox memory caps synchronous runs at Large).',
  };
  ultraBatchJobs.set(batchId, job);
  return job;
}

export function getUltraBatchJob(batchId: string): UltraBatchJob | undefined {
  return ultraBatchJobs.get(batchId);
}

export function cancelUltraBatchJob(batchId: string): UltraBatchJob | undefined {
  const job = ultraBatchJobs.get(batchId);
  if (!job) return undefined;
  job.status = 'cancelled';
  job.updatedAt = new Date().toISOString();
  job.note = 'Batch job cancelled safely by administrator.';
  return job;
}

export function listUltraBatchJobs(): UltraBatchJob[] {
  return Array.from(ultraBatchJobs.values()).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export interface SyntheticReview {
  id: string;
  datasetId: string;
  env: AppMode;
  organizationId: string;
  serviceId: string;
  customerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  isDemoSynthetic: true;
}

export interface SyntheticGenerationLog {
  id: string;
  datasetId: string;
  env: AppMode;
  preset: DatasetSizePreset;
  seedNumber: number;
  cities: string[];
  industryFilter: string[];
  dryRun: boolean;
  counts: DatasetPresetTarget;
  reconciliation: DatasetReconciliation;
  generatedAt: string;
  durationMs: number;
}

export interface DatasetReconciliation {
  valid: boolean;
  orphanBranches: number;
  orphanServices: number;
  orphanAppointments: number;
  negativeTotals: number;
  reconciledOrdersRevenueVnd: number;
  reconciledRefundsVnd: number;
  failedScenarios: {
    cancelledAppointments: number;
    refundedOrders: number;
    pendingVerifications: number;
    lowStockProducts: number;
    regulatedLockedServices: number;
  };
}

export interface ExtendedTestDataset {
  datasetId: string;
  env: AppMode;
  preset: DatasetSizePreset;
  seedNumber: number;
  generatedAt: string;
  cities: string[];
  organizations: Organization[];
  branches: Branch[];
  professionals: Professional[];
  customers: CustomerRecord[];
  services: ServiceItem[];
  products: ProductItem[];
  appointments: Appointment[];
  orders: OrderRecord[];
  reviews: SyntheticReview[];
  suppliersCount: number;
  partnersCount: number;
  coursesCount: number;
  promotionsCount: number;
  historyMonths: number;
  reconciliation: DatasetReconciliation;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITY_DISTRICTS: Record<string, string[]> = Object.fromEntries(
  VN_GEO_MARKETS.map((m) => [m.city, m.districts])
);

const BRAND_PREFIXES = ['AnVy', 'Solis', 'Lumina', 'Botanica', 'Sen', 'Mộc', 'Aura', 'Véra', 'Kōri', 'Nava'];
const BRAND_SUFFIXES = ['Sanctuary', 'Studio', 'Atelier', 'Lounge', 'Wellness', 'Lab', 'House', 'Institute'];
const FIRST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Võ', 'Đặng', 'Bùi', 'Đỗ'];
const LAST_NAMES = ['Minh Lan', 'Hoàng An', 'Thu Thảo', 'Bảo Ngọc', 'Gia Huy', 'Khánh Linh', 'Đức Anh', 'Phương Vy', 'Quang Minh', 'Tâm Như'];

const allLoc = (text: string): Record<Locale, string> => ({
  'vi-VN': text,
  en: text,
  'zh-CN': text,
  'ja-JP': text,
  'ko-KR': text,
});

function localizedServiceTitle(indLabel: Record<Locale, string>, idx: number): Record<Locale, string> {
  return {
    'vi-VN': `${indLabel['vi-VN']} · Liệu trình #${idx + 1}`,
    en: `${indLabel.en} · Session #${idx + 1}`,
    'zh-CN': `${indLabel['zh-CN']} · 护理方案 #${idx + 1}`,
    'ja-JP': `${indLabel['ja-JP']} · コース #${idx + 1}`,
    'ko-KR': `${indLabel['ko-KR']} · 프로그램 #${idx + 1}`,
  };
}

function localizedProductTitle(category: ProductItem['category'], idx: number): Record<Locale, string> {
  const names: Record<ProductItem['category'], Record<Locale, string>> = {
    skincare: { 'vi-VN': 'Tinh chất dưỡng da thảo mộc', en: 'Botanical Skin Serum', 'zh-CN': '植物焕肤精华', 'ja-JP': 'ボタニカル美容液', 'ko-KR': '보태니컬 스킨 세럼' },
    wellness: { 'vi-VN': 'Dầu thư giãn hương gỗ', en: 'Woodland Aromatherapy Oil', 'zh-CN': '木质调舒缓精油', 'ja-JP': 'ウッディアロマオイル', 'ko-KR': '우디 아로마 오일' },
    haircare: { 'vi-VN': 'Kem ủ phục hồi tóc tự nhiên', en: 'Nourishing Hair Mask', 'zh-CN': '植萃修护发膜', 'ja-JP': 'ボタニカルヘアマスク', 'ko-KR': '너리싱 헤어 마스크' },
    nutrition: { 'vi-VN': 'Trà thảo mộc cân bằng mỗi ngày', en: 'Daily Herbal Balance Tea', 'zh-CN': '日常草本平衡茶', 'ja-JP': 'デイリーハーブティー', 'ko-KR': '데일리 허브 밸런스 티' },
    equipment: { 'vi-VN': 'Bộ dụng cụ thư giãn tại nhà', en: 'Home Wellness Tool Kit', 'zh-CN': '居家康养理疗套装', 'ja-JP': 'ホームウェルネスツール', 'ko-KR': '홈 웰니스 툴 키트' },
  };
  const base = names[category];
  return {
    'vi-VN': `${base['vi-VN']} #${idx + 1}`,
    en: `${base.en} #${idx + 1}`,
    'zh-CN': `${base['zh-CN']} #${idx + 1}`,
    'ja-JP': `${base['ja-JP']} #${idx + 1}`,
    'ko-KR': `${base['ko-KR']} #${idx + 1}`,
  };
}

function localizedOrgDesc(indLabel: Record<Locale, string>, city: string, datasetId: string): Record<Locale, string> {
  return {
    'vi-VN': `${indLabel['vi-VN']} tại ${city} — dữ liệu tổng hợp (${datasetId}).`,
    en: `${indLabel.en} in ${city} — synthetic test profile (${datasetId}).`,
    'zh-CN': `${indLabel['zh-CN']}（${city}）— 合成测试机构（${datasetId}）。`,
    'ja-JP': `${indLabel['ja-JP']}（${city}）— 合成テストデータ（${datasetId}）。`,
    'ko-KR': `${indLabel['ko-KR']} (${city}) — 합성 테스트 프로필 (${datasetId}).`,
  };
}

/**
 * Generates a deterministic, reproducible, relationally consistent synthetic dataset
 * across Small / Standard / Large presets. Tagged with env + datasetId + non-contactable test domains.
 */
export function generateSyntheticDataset(options: {
  preset: DatasetSizePreset;
  env?: AppMode;
  seedNumber?: number;
  cities?: string[];
  industryCodes?: string[];
  historyMonths?: number;
}): ExtendedTestDataset {
  const start = Date.now();
  const env: AppMode = options.env ?? 'build';
  const seedNumber = options.seedNumber ?? 20260401;
  const rng = mulberry32(seedNumber);
  const preset = options.preset;
  const target = { ...DATASET_PRESETS[preset] };
  if (options.historyMonths) {
    target.historyMonths = Math.max(1, Math.min(36, options.historyMonths));
  }
  const cities = options.cities?.length ? options.cities : Object.keys(CITY_DISTRICTS);
  const industries = options.industryCodes?.length
    ? INDUSTRIES_36.filter((i) => options.industryCodes!.includes(i.code))
    : INDUSTRIES_36;
  const datasetId = `ds_${env}_${preset}_${seedNumber}`;
  const nowMs = Date.now();
  const dayMs = 86_400_000;

  // 1. Organizations (all fictional)
  const organizations: Organization[] = [];
  for (let i = 0; i < target.organizations; i++) {
    const ind = industries[i % industries.length];
    const city = cities[i % cities.length];
    const dists = CITY_DISTRICTS[city] || ['Trung tâm'];
    const district = dists[i % dists.length];
    const brandName = `${BRAND_PREFIXES[i % BRAND_PREFIXES.length]} ${BRAND_SUFFIXES[Math.floor(i / BRAND_PREFIXES.length) % BRAND_SUFFIXES.length]} #${i + 1}`;
    const orgType: Organization['type'] = ind.regulated && ind.domain === 'health'
      ? 'clinic'
      : ind.domain === 'beauty'
        ? 'salon'
        : ind.domain === 'fitness'
          ? 'fitness'
          : ind.domain === 'commerce'
            ? 'retail'
            : 'wellness';
    organizations.push({
      id: `syn_org_${i + 1}`,
      name: brandName,
      slug: `syn-org-${i + 1}`,
      industryCode: ind.code,
      type: orgType,
      legalName: `${brandName} Demo Co., Ltd.`,
      city,
      district,
      description: localizedOrgDesc(ind.label, city, datasetId),
      verificationStatus: i % 11 === 0 ? 'under_review' : ind.regulated ? 'submitted' : 'verified',
      trustHighlights: ind.regulated ? ['Compliance-gated simulation'] : ['Verified synthetic profile'],
      sponsored: i % 14 === 0,
      operatingHours: '09:00 – 20:30',
      isDemoSynthetic: true,
    });
  }

  // 2. Branches
  const branches: Branch[] = [];
  for (let i = 0; i < target.branches; i++) {
    const org = organizations[i % organizations.length];
    const brId = `syn_br_${i + 1}`;
    const coord = deterministicBranchCoord(org.city, brId);
    branches.push({
      id: brId,
      organizationId: org.id,
      name: `${org.name} · Branch ${(Math.floor(i / organizations.length)) + 1}`,
      city: org.city,
      district: org.district,
      marketCode: coord.marketCode,
      latitude: coord.lat,
      longitude: coord.lng,
      locationAccuracyM: 50,
      address: `${10 + (i % 180)} Đường Synthetic, ${org.district}`,
      phone: `+84 00 000 ${String(i % 10000).padStart(4, '0')}`,
      openTime: '09:00',
      closeTime: '20:30',
      roomCount: 3 + (i % 8),
      status: i % 25 === 0 ? 'maintenance' : 'active',
    });
  }

  // 3. Professionals
  const professionals: Professional[] = [];
  for (let i = 0; i < target.professionals; i++) {
    const br = branches[i % branches.length];
    const fn = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length]}`;
    const org = organizations.find((o) => o.id === br.organizationId) || organizations[0];
    professionals.push({
      id: `syn_pro_${i + 1}`,
      organizationId: org.id,
      branchId: br.id,
      fullName: `${fn} (${i + 1})`,
      initials: fn.split(' ').slice(-2).map((w) => w[0] || 'V').join('').toUpperCase(),
      roleId: org.type === 'clinic' ? 'R16' : 'R14',
      specialty: {
        'vi-VN': `Chuyên viên · ${org.industryCode}`,
        en: `Specialist · ${org.industryCode}`,
        'zh-CN': `专业师 · ${org.industryCode}`,
        'ja-JP': `専門スタッフ · ${org.industryCode}`,
        'ko-KR': `전문가 · ${org.industryCode}`,
      },
      languages: ['vi-VN', 'en'],
      yearsExperience: 1 + (i % 14),
      verificationStatus: i % 10 === 0 ? 'under_review' : 'verified',
      credentialLabel: {
        'vi-VN': 'Chứng chỉ mô phỏng (Demo)',
        en: 'Synthetic Demo Credential',
        'zh-CN': '合成演示资质',
        'ja-JP': '合成デモ資格',
        'ko-KR': '합성 데모 자격',
      },
      availableSlots: ['09:00', '10:30', '13:30', '15:00', '17:00'],
      isDemoSynthetic: true,
    });
  }

  // 4. Customers (non-contactable .test.vivora.asia domains)
  const customers: CustomerRecord[] = [];
  for (let i = 0; i < target.customers; i++) {
    const org = organizations[i % organizations.length];
    const name = `${FIRST_NAMES[(i + 3) % FIRST_NAMES.length]} ${LAST_NAMES[(i * 7) % LAST_NAMES.length]} #${i + 1}`;
    customers.push({
      id: `syn_cust_${i + 1}`,
      organizationId: org.id,
      fullName: name,
      email: `customer.${i + 1}@${datasetId}.test.vivora.asia`,
      phone: `+84 00 100 ${String(i % 10000).padStart(4, '0')}`,
      tags: i % 5 === 0 ? ['vip', 'synthetic'] : ['synthetic'],
      segment: i % 5 === 0 ? 'vip' : i % 3 === 0 ? 'returning' : i % 13 === 0 ? 'inactive' : 'new',
      totalSpentVnd: Math.floor(rng() * 150) * 100_000,
      visitCount: Math.floor(rng() * 16),
      lastVisitDate: new Date(nowMs - Math.floor(rng() * target.historyMonths * 30) * dayMs).toISOString().slice(0, 10),
      marketingConsent: false,
      notes: 'Synthetic test record (no real PII).',
    });
  }

  // 5. Services
  const services: ServiceItem[] = [];
  for (let i = 0; i < target.services; i++) {
    const br = branches[i % branches.length];
    const org = organizations.find((o) => o.id === br.organizationId) || organizations[0];
    const ind = INDUSTRIES_36.find((x) => x.code === org.industryCode) || INDUSTRIES_36[0];
    const price = (3 + Math.floor(rng() * 28)) * 100_000;
    services.push({
      id: `syn_svc_${i + 1}`,
      organizationId: org.id,
      branchId: br.id,
      industryCode: ind.code,
      name: localizedServiceTitle(ind.label, i),
      description: {
        'vi-VN': `Dịch vụ thử nghiệm tại ${org.city} (${ind.code}).`,
        en: `Synthetic test service in ${org.city} (${ind.code}).`,
        'zh-CN': `${org.city} 合成测试服务（${ind.code}）。`,
        'ja-JP': `${org.city} のテストサービス（${ind.code}）。`,
        'ko-KR': `${org.city} 합성 테스트 서비스 (${ind.code}).`,
      },
      durationMinutes: [45, 60, 75, 90][i % 4],
      prepMinutes: 10,
      bufferMinutes: 10,
      priceVnd: price,
      depositVnd: 0,
      capacity: 1 + (i % 4),
      regulated: ind.regulated,
      eligibleForFirstBooking: !ind.regulated && i % 2 === 0,
      tags: [ind.domain, ind.code.toLowerCase(), 'synthetic'],
      isDemoSynthetic: true,
    });
  }

  // 6. Products (includes stock shortage scenarios)
  const products: ProductItem[] = [];
  const prodCats: ProductItem['category'][] = ['skincare', 'wellness', 'haircare', 'nutrition', 'equipment'];
  for (let i = 0; i < target.products; i++) {
    const org = organizations[i % organizations.length];
    const stock = i % 19 === 0 ? 0 : i % 11 === 0 ? 2 : 12 + (i % 80);
    products.push({
      id: `syn_prod_${i + 1}`,
      organizationId: org.id,
      sku: `SYN-${String(i + 1).padStart(5, '0')}`,
      brand: org.name.split(' ')[0],
      category: prodCats[i % prodCats.length],
      name: localizedProductTitle(prodCats[i % prodCats.length], i),
      description: {
        'vi-VN': `Sản phẩm thương mại tổng hợp (${datasetId}).`,
        en: `Synthetic commerce product (${datasetId}).`,
        'zh-CN': `合成电商测试商品（${datasetId}）。`,
        'ja-JP': `合成ECテスト商品（${datasetId}）。`,
        'ko-KR': `합성 커머스 테스트 상품 (${datasetId}).`,
      },
      ingredientsSummary: {
        'vi-VN': 'Danh mục minh họa an toàn (không chứa dữ liệu y tế).',
        en: 'Safe synthetic demo listing (non-medical).',
        'zh-CN': '安全合成演示条目（非医疗）。',
        'ja-JP': '安全な合成デモ表示（非医療）。',
        'ko-KR': '안전한 합성 데모 항목 (비의료).',
      },
      priceVnd: (2 + Math.floor(rng() * 30)) * 100_000,
      stockQty: stock,
      regulated: i % 23 === 0,
      isDemoSynthetic: true,
    });
  }

  // 7. Appointments (includes confirmed, completed, cancelled, no_show, refunded)
  const appointments: Appointment[] = [];
  const bookingStatuses: Appointment['status'][] = ['completed', 'completed', 'confirmed', 'checked_in', 'cancelled', 'no_show', 'refunded'];
  for (let i = 0; i < target.appointments; i++) {
    const svc = services[i % services.length];
    const pro = professionals[i % professionals.length];
    const cust = customers[i % customers.length];
    const status = bookingStatuses[i % bookingStatuses.length];
    const discount = svc.eligibleForFirstBooking && i % 5 === 0 ? Math.round(svc.priceVnd * 0.1) : 0;
    const total = Math.max(0, svc.priceVnd - discount);
    const createdAt = new Date(nowMs - Math.floor(rng() * target.historyMonths * 30) * dayMs).toISOString();
    appointments.push({
      id: `syn_apt_${i + 1}`,
      organizationId: svc.organizationId,
      branchId: svc.branchId,
      serviceId: svc.id,
      serviceNameSnapshot: svc.name,
      professionalId: pro.id,
      professionalName: pro.fullName,
      userId: cust.id,
      customerId: cust.id,
      customerName: cust.fullName,
      date: createdAt.slice(0, 10),
      timeSlot: ['09:00', '10:30', '13:30', '15:00', '17:00'][i % 5],
      endTime: ['10:00', '11:30', '14:30', '16:00', '18:00'][i % 5],
      durationMinutes: svc.durationMinutes,
      status,
      basePriceVnd: svc.priceVnd,
      discountVnd: discount,
      finalPriceVnd: total,
      pointsAwarded: status === 'completed' ? Math.floor(total / 10_000) : 0,
      paymentStatus: status === 'refunded' ? 'refunded' : status === 'completed' ? 'sandbox_paid' : 'unpaid',
      createdAt,
    });
  }

  // 8. Orders (includes sandbox_paid, pending, refunded)
  const orders: OrderRecord[] = [];
  let reconciledRevenue = 0;
  let reconciledRefunds = 0;
  for (let i = 0; i < target.orders; i++) {
    const prod = products[i % products.length];
    const cust = customers[i % customers.length];
    const qty = 1 + (i % 3);
    const subtotal = prod.priceVnd * qty;
    const discount = i % 7 === 0 ? 50_000 : 0;
    const total = Math.max(0, subtotal - discount);
    const isRefund = i % 17 === 0;
    const isFailed = i % 29 === 0;
    const status: OrderRecord['status'] = isRefund ? 'refunded' : isFailed ? 'cancelled' : 'completed';
    if (status === 'completed') reconciledRevenue += total;
    if (status === 'refunded') reconciledRefunds += total;
    orders.push({
      id: `syn_ord_${i + 1}`,
      organizationId: prod.organizationId,
      userId: cust.id,
      customerName: cust.fullName,
      items: [{ productId: prod.id, sku: prod.sku, name: prod.name, qty, unitPriceVnd: prod.priceVnd, lineTotalVnd: subtotal }],
      subtotalVnd: subtotal,
      discountVnd: discount,
      totalVnd: total,
      paymentMethod: i % 2 === 0 ? 'sandbox_qr' : 'sandbox_payos',
      paymentStatus: isRefund ? 'refunded' : isFailed ? 'pending_verification' : 'sandbox_paid',
      status,
      pointsAwarded: status === 'completed' ? Math.floor(total / 10_000) : 0,
      shippingAddress: `${1 + (i % 120)} Test Avenue, ${cities[i % cities.length]}`,
      createdAt: new Date(nowMs - Math.floor(rng() * target.historyMonths * 30) * dayMs).toISOString(),
    });
  }

  // 9. Synthetic Reviews
  const reviews: SyntheticReview[] = [];
  for (let i = 0; i < target.reviews; i++) {
    const svc = services[i % services.length];
    const cust = customers[i % customers.length];
    reviews.push({
      id: `syn_rev_${i + 1}`,
      datasetId,
      env,
      organizationId: svc.organizationId,
      serviceId: svc.id,
      customerId: cust.id,
      rating: 3 + (i % 3),
      comment: `Synthetic feedback #${i + 1} — calm ambience and transparent pricing.`,
      createdAt: new Date(nowMs - Math.floor(rng() * target.historyMonths * 30) * dayMs).toISOString(),
      isDemoSynthetic: true,
    });
  }

  // Integrity & Reconciliation Check
  const orgIds = new Set(organizations.map((o) => o.id));
  const svcIds = new Set(services.map((s) => s.id));
  const orphanBranches = branches.filter((b) => !orgIds.has(b.organizationId)).length;
  const orphanServices = services.filter((s) => !orgIds.has(s.organizationId)).length;
  const orphanAppointments = appointments.filter((a) => !svcIds.has(a.serviceId)).length;
  const negativeTotals =
    orders.filter((o) => o.totalVnd < 0).length +
    appointments.filter((a) => a.finalPriceVnd < 0).length;

  const reconciliation: DatasetReconciliation = {
    valid: orphanBranches === 0 && orphanServices === 0 && orphanAppointments === 0 && negativeTotals === 0,
    orphanBranches,
    orphanServices,
    orphanAppointments,
    negativeTotals,
    reconciledOrdersRevenueVnd: reconciledRevenue,
    reconciledRefundsVnd: reconciledRefunds,
    failedScenarios: {
      cancelledAppointments: appointments.filter((a) => a.status === 'cancelled' || a.status === 'no_show').length,
      refundedOrders: orders.filter((o) => o.status === 'refunded').length,
      pendingVerifications: organizations.filter((o) => o.verificationStatus !== 'verified').length,
      lowStockProducts: products.filter((p) => p.stockQty <= 2).length,
      regulatedLockedServices: services.filter((s) => s.regulated).length,
    },
  };

  // Prevent unused timing lint
  void start;

  return {
    datasetId,
    env,
    preset,
    seedNumber,
    generatedAt: new Date().toISOString(),
    cities,
    organizations,
    branches,
    professionals,
    customers,
    services,
    products,
    appointments,
    orders,
    reviews,
    suppliersCount: target.suppliers,
    partnersCount: target.partners,
    coursesCount: target.courses,
    promotionsCount: target.promotions,
    historyMonths: target.historyMonths,
    reconciliation,
  };
}

/**
 * OFFICIAL ZERO-TRANSACTION BOOTSTRAP.
 * Starts with zero sample customers, organizations, appointments, orders, loyalty transactions,
 * reviews, students, credentials, or referrals. Retains approved system foundations only.
 */
export function createOfficialEmptyDataset(): AppDataset {
  return {
    organizations: [],
    branches: [],
    professionals: [],
    services: [],
    products: [],
    appointments: [],
    customers: [],
    orders: [],
    promotions: [],
    loyaltyAccounts: [],
    loyaltyTransactions: [],
    careRoutines: [],
    familyMembers: [],
    verificationRequests: [],
    featureFlags: [...FEATURE_FLAGS_20, ...EDUCATION_FEATURE_FLAGS].map((f) => ({
      ...f,
      enabledInDemo: false,
      enabledInOfficial: false,
    })),
    auditLogs: [],
    notifications: [],
    articles: [],
    referrals: [],
    roleAssignments: [],
    academies: [],
    educationBranches: [],
    instructors: [],
    courses: [],
    scholarships: [],
    enrollments: [],
    attendance: [],
    assessments: [],
    credentials: [],
    skillPassports: [],
    careerListings: [],
    careerApplications: [],
    educationFinance: [],
  };
}

/**
 * Restores baseline seed dataset for Build/Demo environments.
 */
export function createBaselineDatasetForMode(mode: AppMode): AppDataset {
  return mode === 'official' ? createOfficialEmptyDataset() : createSeedDataset();
}
