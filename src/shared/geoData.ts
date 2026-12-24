import type { Locale } from './types.ts';

export const ADMIN_GEO_VERSION = 'VN-2026-V1';

export interface GeoMarket {
  code: string;
  name: Record<Locale, string>;
  city: string;
  lat: number;
  lng: number;
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number };
  districts: string[];
  homeServiceRadiusKm: number;
}

export const VN_GEO_MARKETS: GeoMarket[] = [
  {
    code: 'VN-SG',
    city: 'TP. Hồ Chí Minh',
    name: {
      'vi-VN': 'TP. Hồ Chí Minh',
      en: 'Ho Chi Minh City',
      'zh-CN': '胡志明市',
      'ja-JP': 'ホーチミン市',
      'ko-KR': '호치민시',
    },
    lat: 10.7769,
    lng: 106.7009,
    bounds: { minLat: 10.68, maxLat: 10.89, minLng: 106.59, maxLng: 106.82 },
    districts: ['Quận 1', 'Quận 3', 'Thủ Đức', 'Phú Nhuận', 'Quận 7', 'Bình Thạnh'],
    homeServiceRadiusKm: 18,
  },
  {
    code: 'VN-HN',
    city: 'Hà Nội',
    name: {
      'vi-VN': 'Hà Nội',
      en: 'Hanoi',
      'zh-CN': '河内',
      'ja-JP': 'ハノイ',
      'ko-KR': '하노이',
    },
    lat: 21.0285,
    lng: 105.8542,
    bounds: { minLat: 20.96, maxLat: 21.09, minLng: 105.76, maxLng: 105.92 },
    districts: ['Hoàn Kiếm', 'Cầu Giấy', 'Tây Hồ', 'Đống Đa', 'Hai Bà Trưng', 'Ba Đình'],
    homeServiceRadiusKm: 16,
  },
  {
    code: 'VN-DN',
    city: 'Đà Nẵng',
    name: {
      'vi-VN': 'Đà Nẵng',
      en: 'Da Nang',
      'zh-CN': '岘港',
      'ja-JP': 'ダナン',
      'ko-KR': '다낭',
    },
    lat: 16.0544,
    lng: 108.2022,
    bounds: { minLat: 15.98, maxLat: 16.12, minLng: 108.13, maxLng: 108.26 },
    districts: ['Hải Châu', 'Sơn Trà', 'Thanh Khê', 'Ngũ Hành Sơn'],
    homeServiceRadiusKm: 14,
  },
  {
    code: 'VN-HP',
    city: 'Hải Phòng',
    name: {
      'vi-VN': 'Hải Phòng',
      en: 'Hai Phong',
      'zh-CN': '海防',
      'ja-JP': 'ハイフォン',
      'ko-KR': '하이퐁',
    },
    lat: 20.8449,
    lng: 106.6881,
    bounds: { minLat: 20.79, maxLat: 20.89, minLng: 106.62, maxLng: 106.75 },
    districts: ['Hồng Bàng', 'Lê Chân', 'Ngô Quyền', 'Hải An'],
    homeServiceRadiusKm: 12,
  },
  {
    code: 'VN-CT',
    city: 'Cần Thơ',
    name: {
      'vi-VN': 'Cần Thơ',
      en: 'Can Tho',
      'zh-CN': '芹苴',
      'ja-JP': 'カントー',
      'ko-KR': '껀터',
    },
    lat: 10.0452,
    lng: 105.7469,
    bounds: { minLat: 10.0, maxLat: 10.09, minLng: 105.7, maxLng: 105.8 },
    districts: ['Ninh Kiều', 'Cái Răng', 'Bình Thủy'],
    homeServiceRadiusKm: 12,
  },
  {
    code: 'VN-HU',
    city: 'Huế',
    name: {
      'vi-VN': 'Huế',
      en: 'Hue',
      'zh-CN': '顺化',
      'ja-JP': 'フエ',
      'ko-KR': '후에',
    },
    lat: 16.4637,
    lng: 107.5909,
    bounds: { minLat: 16.42, maxLat: 16.51, minLng: 107.54, maxLng: 107.64 },
    districts: ['Phú Hội', 'Vĩnh Ninh', 'An Cựu', 'Thủy Xuân'],
    homeServiceRadiusKm: 10,
  },
  {
    code: 'VN-NT',
    city: 'Nha Trang',
    name: {
      'vi-VN': 'Nha Trang',
      en: 'Nha Trang',
      'zh-CN': '芽庄',
      'ja-JP': 'ニャチャン',
      'ko-KR': '냐짱',
    },
    lat: 12.2388,
    lng: 109.1967,
    bounds: { minLat: 12.18, maxLat: 12.3, minLng: 109.15, maxLng: 109.23 },
    districts: ['Lộc Thọ', 'Tân Lập', 'Vĩnh Hải', 'Phước Long'],
    homeServiceRadiusKm: 10,
  },
  {
    code: 'VN-DL',
    city: 'Đà Lạt',
    name: {
      'vi-VN': 'Đà Lạt',
      en: 'Da Lat',
      'zh-CN': '大叻',
      'ja-JP': 'ダラット',
      'ko-KR': '달랏',
    },
    lat: 11.9404,
    lng: 108.4583,
    bounds: { minLat: 11.9, maxLat: 11.98, minLng: 108.4, maxLng: 108.5 },
    districts: ['Phường 1', 'Phường 2', 'Phường 4', 'Phường 8'],
    homeServiceRadiusKm: 10,
  },
];

export type MapProviderType = 'maplibre_osm' | 'google_maps_adapter' | 'mapbox_adapter';

export interface MapProviderConfig {
  activeProvider: MapProviderType;
  tileUrl: string;
  attribution: string;
  googleMapsConfigured: boolean;
  mapboxConfigured: boolean;
  routeEtaAvailable: boolean;
}

export function resolveMapProviderConfig(env: {
  tileUrl?: string;
  googleKey?: string;
  mapboxToken?: string;
}): MapProviderConfig {
  return {
    activeProvider: 'maplibre_osm',
    tileUrl: env.tileUrl || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors',
    googleMapsConfigured: Boolean(env.googleKey),
    mapboxConfigured: Boolean(env.mapboxToken),
    routeEtaAvailable: Boolean(env.googleKey || env.mapboxToken),
  };
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function resolveMarketByCity(city: string): GeoMarket {
  const norm = city.toLowerCase();
  const match = VN_GEO_MARKETS.find(
    (m) =>
      m.city.toLowerCase() === norm ||
      m.name.en.toLowerCase() === norm ||
      norm.includes(m.name.en.toLowerCase()) ||
      norm.includes(m.city.toLowerCase())
  );
  return match || VN_GEO_MARKETS[0];
}

/**
 * Deterministic fictional offset around a market center so seed/synthetic orgs
 * never overlap at one coordinate and never impersonate real businesses.
 */
export function deterministicBranchCoord(city: string, key: string): { lat: number; lng: number; marketCode: string } {
  const market = resolveMarketByCity(city);
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const u1 = ((hash >>> 0) % 1000) / 1000;
  const u2 = (((hash * 2654435761) >>> 0) % 1000) / 1000;
  const lat = market.bounds.minLat + u1 * (market.bounds.maxLat - market.bounds.minLat);
  const lng = market.bounds.minLng + u2 * (market.bounds.maxLng - market.bounds.minLng);
  return {
    lat: Math.round(lat * 100000) / 100000,
    lng: Math.round(lng * 100000) / 100000,
    marketCode: market.code,
  };
}

export interface GeoDemandCell {
  city: string;
  marketCode: string;
  lat: number;
  lng: number;
  branchCount: number;
  bookingCount: number;
  demandScore: number; // 0-100 aggregated metric
}

export function computeGeoDemandHeatmap(
  branches: { city: string }[],
  bookingsByCity: Record<string, number>
): GeoDemandCell[] {
  const grouped = new Map<string, number>();
  for (const b of branches) {
    grouped.set(b.city, (grouped.get(b.city) ?? 0) + 1);
  }
  let maxScore = 1;
  const raw: GeoDemandCell[] = [];
  for (const market of VN_GEO_MARKETS) {
    const branchCount = grouped.get(market.city) ?? 0;
    const bookingCount = bookingsByCity[market.city] ?? 0;
    const score = bookingCount * 3 + branchCount * 2;
    if (score > maxScore) maxScore = score;
    raw.push({
      city: market.city,
      marketCode: market.code,
      lat: market.lat,
      lng: market.lng,
      branchCount,
      bookingCount,
      demandScore: score,
    });
  }
  return raw.map((c) => ({
    ...c,
    demandScore: Math.round((c.demandScore / maxScore) * 100),
  }));
}
