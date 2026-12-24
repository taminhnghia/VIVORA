import type { AppDataset } from './seed.ts';
import {
  computeMatchScore,
  MAIN_CATEGORIES_8,
  normalizeSearchText,
  type MainCategoryCode,
} from '../src/shared/categories.ts';
import { MODULE_DIRECTORY } from '../src/shared/navigation.ts';
import type { Locale, WorkspaceType } from '../src/shared/types.ts';

export type SearchResultGroup =
  | 'services'
  | 'businesses'
  | 'professionals'
  | 'products'
  | 'courses'
  | 'academies'
  | 'jobs'
  | 'articles'
  | 'modules';

export interface SearchResultItem {
  id: string;
  group: SearchResultGroup;
  title: string;
  subtitle: string;
  badge?: string;
  regulated?: boolean;
  verified?: boolean;
  priceVnd?: number;
  categoryCode?: MainCategoryCode;
  targetWorkspace: WorkspaceType;
  targetView?: string;
  targetEntityId?: string;
  score: number;
}

export interface SearchResponse {
  query: string;
  normalizedQuery: string;
  locale: Locale;
  total: number;
  mode: 'deterministic_search';
  groups: Record<SearchResultGroup, SearchResultItem[]>;
}

const VALID_LOCALES: Locale[] = ['vi-VN', 'en', 'zh-CN', 'ja-JP', 'ko-KR'];

/**
 * Deterministic, privacy-safe Universal Intelligent Search.
 * - Vietnamese accent-insensitive (đ/Đ folded, combining diacritics removed)
 * - Multilingual synonyms across 5 locales + typo tolerance (edit distance <= 1)
 * - Strictly excludes private/sensitive records (careRoutines, familyMembers, customers, orders, auditLogs, credentials)
 * - Respects workspace RBAC for module directory entries
 */
export function searchCatalog(
  ds: AppDataset,
  options: {
    query: string;
    locale?: string;
    categoryCode?: string;
    allowedWorkspaces?: WorkspaceType[];
    limitPerGroup?: number;
  }
): SearchResponse {
  const locale: Locale = VALID_LOCALES.includes(options.locale as Locale)
    ? (options.locale as Locale)
    : 'vi-VN';
  const rawQuery = (options.query || '').trim().slice(0, 120);
  const normalizedQuery = normalizeSearchText(rawQuery);
  const limit = Math.min(Math.max(options.limitPerGroup ?? 5, 1), 12);
  const allowedWs = new Set<WorkspaceType>(options.allowedWorkspaces ?? ['consumer', 'demo']);

  const groups: Record<SearchResultGroup, SearchResultItem[]> = {
    services: [],
    businesses: [],
    professionals: [],
    products: [],
    courses: [],
    academies: [],
    jobs: [],
    articles: [],
    modules: [],
  };

  const catFilter = options.categoryCode
    ? MAIN_CATEGORIES_8.find((c) => c.code === options.categoryCode)
    : undefined;

  // 1. Published Services (regulated items remain flagged clearly)
  for (const svc of ds.services) {
    if (catFilter && !catFilter.industryCodes.includes(svc.industryCode)) continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          svc.name[locale],
          svc.name.en,
          svc.name['vi-VN'],
          svc.description[locale],
          svc.industryCode,
          ...svc.tags,
        ])
      : 10;
    if (score > 0) {
      groups.services.push({
        id: svc.id,
        group: 'services',
        title: svc.name[locale],
        subtitle: `${svc.durationMinutes} min · ${svc.industryCode}`,
        regulated: svc.regulated,
        verified: true,
        priceVnd: svc.priceVnd,
        targetWorkspace: 'consumer',
        targetView: 'explore',
        targetEntityId: svc.id,
        score,
      });
    }
  }

  // 2. Verified Businesses / Organizations
  for (const org of ds.organizations) {
    if (catFilter && !catFilter.industryCodes.includes(org.industryCode)) continue;
    const branchCities = ds.branches
      .filter((b) => b.organizationId === org.id)
      .map((b) => `${b.address} ${b.city}`)
      .join(' ');
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          org.name,
          org.description[locale],
          org.type,
          org.district,
          org.city,
          org.industryCode,
          branchCities,
        ])
      : 10;
    if (score > 0) {
      groups.businesses.push({
        id: org.id,
        group: 'businesses',
        title: org.name,
        subtitle: `${org.type} · ${org.district}, ${org.city}`,
        verified: org.verificationStatus === 'verified',
        regulated: org.type === 'clinic',
        targetWorkspace: 'consumer',
        targetView: 'explore',
        targetEntityId: org.id,
        score,
      });
    }
  }

  // 3. Professionals
  for (const pro of ds.professionals) {
    if (catFilter && catFilter.domain === 'shopping') continue;
    const org = ds.organizations.find((o) => o.id === pro.organizationId);
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          pro.fullName,
          pro.specialty[locale],
          pro.specialty.en,
          pro.credentialLabel[locale],
          org?.name || '',
        ])
      : 8;
    if (score > 0) {
      groups.professionals.push({
        id: pro.id,
        group: 'professionals',
        title: pro.fullName,
        subtitle: `${pro.specialty[locale]}${org ? ` · ${org.name}` : ''}`,
        verified: pro.verificationStatus === 'verified',
        targetWorkspace: 'consumer',
        targetView: 'explore',
        targetEntityId: pro.organizationId,
        score,
      });
    }
  }

  // 4. Products (Commerce)
  for (const prod of ds.products) {
    if (catFilter && catFilter.code !== 'C08' && catFilter.domain !== 'beauty' && catFilter.domain !== 'nutrition') continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          prod.name[locale],
          prod.name.en,
          prod.name['vi-VN'],
          prod.brand,
          prod.category,
          prod.sku,
          prod.description[locale],
        ])
      : 10;
    if (score > 0) {
      groups.products.push({
        id: prod.id,
        group: 'products',
        title: prod.name[locale],
        subtitle: `${prod.brand} · ${prod.category}`,
        priceVnd: prod.priceVnd,
        regulated: prod.regulated,
        verified: true,
        targetWorkspace: 'consumer',
        targetView: 'shop',
        targetEntityId: prod.id,
        score,
      });
    }
  }

  // 5. Academy Courses
  for (const course of ds.courses) {
    if (catFilter && catFilter.code !== 'C07' && catFilter.domain !== 'education') continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          course.title[locale],
          course.title.en,
          course.title['vi-VN'],
          course.summary[locale],
          course.academyKey,
          course.deliveryMode,
          ...course.tags,
        ])
      : 10;
    if (score > 0) {
      groups.courses.push({
        id: course.id,
        group: 'courses',
        title: course.title[locale],
        subtitle: `${course.durationHours}h · ${course.deliveryMode}`,
        priceVnd: course.tuitionVnd,
        regulated: course.regulated,
        verified: true,
        targetWorkspace: 'consumer',
        targetView: 'academy',
        targetEntityId: course.id,
        score,
      });
    }
  }

  // 6. Training Centers / Academies
  for (const acad of ds.academies) {
    if (catFilter && catFilter.code !== 'C07') continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [acad.name, acad.description[locale], acad.city, acad.model])
      : 8;
    if (score > 0) {
      groups.academies.push({
        id: acad.id,
        group: 'academies',
        title: acad.name,
        subtitle: `${acad.city} · ${acad.branchesCount} branch(es)`,
        verified: acad.verificationStatus === 'verified',
        targetWorkspace: 'consumer',
        targetView: 'academy',
        targetEntityId: acad.id,
        score,
      });
    }
  }

  // 7. Career Listings
  for (const job of ds.careerListings) {
    if (catFilter && catFilter.code !== 'C07') continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          job.title[locale],
          job.title.en,
          job.title['vi-VN'],
          job.companyName,
          job.city,
          job.type,
        ])
      : 8;
    if (score > 0) {
      groups.jobs.push({
        id: job.id,
        group: 'jobs',
        title: job.title[locale],
        subtitle: `${job.companyName} · ${job.city}`,
        verified: job.verifiedBusiness,
        targetWorkspace: 'consumer',
        targetView: 'careers',
        targetEntityId: job.id,
        score,
      });
    }
  }

  // 8. Published Editorial Articles
  for (const art of ds.articles) {
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [art.title[locale], art.title.en, art.excerpt[locale], art.category])
      : 6;
    if (score > 0) {
      groups.articles.push({
        id: art.id,
        group: 'articles',
        title: art.title[locale],
        subtitle: `${art.category} · ${art.readMinutes} min`,
        targetWorkspace: 'consumer',
        targetView: 'home',
        targetEntityId: art.id,
        score,
      });
    }
  }

  // 9. Accessible Module Directory (RBAC-filtered)
  for (const mod of MODULE_DIRECTORY) {
    if (mod.requiredWorkspaceAccess && !allowedWs.has(mod.requiredWorkspaceAccess)) continue;
    const score = normalizedQuery
      ? computeMatchScore(rawQuery, [
          mod.label[locale],
          mod.label.en,
          mod.description[locale],
          ...mod.keywords,
        ])
      : 10;
    if (score > 0) {
      groups.modules.push({
        id: mod.id,
        group: 'modules',
        title: mod.label[locale],
        subtitle: mod.description[locale],
        targetWorkspace: mod.workspace,
        targetView: mod.consumerView,
        score,
      });
    }
  }

  let total = 0;
  (Object.keys(groups) as SearchResultGroup[]).forEach((k) => {
    groups[k].sort((a, b) => b.score - a.score);
    groups[k] = groups[k].slice(0, limit);
    total += groups[k].length;
  });

  return {
    query: rawQuery,
    normalizedQuery,
    locale,
    total,
    mode: 'deterministic_search',
    groups,
  };
}
