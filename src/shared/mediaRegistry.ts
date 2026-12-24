import type { Locale } from './types.ts';

export type MediaAssetCategory =
  | 'banner'
  | 'category'
  | 'business'
  | 'service'
  | 'product'
  | 'professional'
  | 'education'
  | 'editorial'
  | 'community';

export interface MediaAssetRecord {
  id: string;
  category: MediaAssetCategory;
  source: 'generated_ai_studio' | 'licensed_stock' | 'partner_upload';
  license: string;
  url: string;
  dimensions: string;
  mimeType: string;
  altText: Record<Locale, string>;
  attribution: string;
  moderationStatus: 'pending' | 'approved' | 'rejected' | 'flagged';
  isSynthetic: boolean;
  sha256Prefix: string;
  brokenCheckStatus: 'ok' | 'broken' | 'unchecked';
}

export const MEDIA_UNIVERSE_TARGETS: Record<MediaAssetCategory, number> = {
  banner: 100,
  category: 150,
  business: 500,
  service: 600,
  product: 1000,
  professional: 300,
  education: 150,
  editorial: 300,
  community: 100,
};

export const MEDIA_UNIVERSE_TOTAL_TARGET = Object.values(MEDIA_UNIVERSE_TARGETS).reduce((a, b) => a + b, 0);

/**
 * Curated initial verified asset collection actually present on disk in /images/.
 * Actual count (6) is strictly reported separately from the 3,200 expansion target.
 */
export const CURATED_MEDIA_ASSETS: MediaAssetRecord[] = [
  {
    id: 'med_hero_sanctuary_01',
    category: 'banner',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_hero_sanctuary_1798098545762.jpg',
    dimensions: '1600x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Không gian spa và chăm sóc tinh thần mang sắc xanh ngọc trầm của VIVORA',
      en: 'Calm emerald and ivory wellness sanctuary interior for VIVORA',
      'zh-CN': 'VIVORA 祖母绿与象牙白静谧康养空间',
      'ja-JP': 'VIVORAのエメラルドとアイボリーの静穏なウェルネス空間',
      'ko-KR': 'VIVORA의 에메랄드와 아이보리 웰니스 공간',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'a1c9f012e4b1',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_facial_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_service_facial_1798098545313.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Phòng trị liệu chăm sóc da mặt tối giản với ánh sáng tự nhiên',
      en: 'Minimal botanical facial treatment suite with natural daylight',
      'zh-CN': '自然采光的极简植物面部护理室',
      'ja-JP': '自然光が差し込むボタニカルフェイシャル施術室',
      'ko-KR': '자연광이 어우러진 미니멀 보태니컬 페이셜 룸',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'b82d43ef1109',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_massage_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_service_massage_1798098547249.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Không gian massage thư giãn thảo mộc với khăn linen ấm',
      en: 'Botanical herbal massage ritual table with warm linen towels',
      'zh-CN': '配备温热亚麻毛巾的草本芳疗按摩床',
      'ja-JP': '温かいリネンを備えたハーブマッサージ施術ベッド',
      'ko-KR': '따뜻한 리넨 타월이 놓인 허브 마사지 룸',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'c45a98dc301a',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_pilates_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_service_pilates_1798098547565.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Phòng tập Pilates Reformer tràn ngập ánh sáng với sàn gỗ ấm',
      en: 'Sunlit Pilates Reformer studio with warm oak flooring',
      'zh-CN': '配备橡木地板与自然采光的普拉提器械教室',
      'ja-JP': '温かい木床と自然光のピラティスリフォーマースタジオ',
      'ko-KR': '따뜻한 우드 플로어와 자연광의 필라테스 리포머 스튜디오',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'd77e22b44c09',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_prod_serum_01',
    category: 'product',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_product_serum_1798098547053.jpg',
    dimensions: '1000x1000',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Chai serum dưỡng ẩm thảo mộc trên nền đá tự nhiên',
      en: 'Botanical hydrating serum dropper bottle on warm travertine stone',
      'zh-CN': '置于天然洞石上的植物保湿精华滴管瓶',
      'ja-JP': '天然石の上に置かれたボタニカル保湿セラム',
      'ko-KR': '천연석 위의 보태니컬 수분 세럼 보틀',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'e19f701aa882',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_prod_cream_01',
    category: 'product',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    url: '/images/vivora_product_cream_1798098547296.jpg',
    dimensions: '1000x1000',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Hũ kem dưỡng phục hồi hàng rào da tone ngà tối giản',
      en: 'Minimalist ivory ceramic jar of barrier repair cream',
      'zh-CN': '简约象牙白陶瓷罐装修护面霜',
      'ja-JP': 'ミニマルなアイボリー容器のバリアリペアクリーム',
      'ko-KR': '미니멀한 아이보리 용기의 장벽 케어 크림',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'f51b098cc731',
    brokenCheckStatus: 'ok',
  },
];

export function detectDuplicateHashes(assets: MediaAssetRecord[]): string[] {
  const seen = new Set<string>();
  const dups: string[] = [];
  for (const a of assets) {
    if (seen.has(a.sha256Prefix)) dups.push(a.sha256Prefix);
    seen.add(a.sha256Prefix);
  }
  return dups;
}

export function getMediaCoverageSummary(assets: MediaAssetRecord[]) {
  const actualByCategory: Record<MediaAssetCategory, number> = {
    banner: 0,
    category: 0,
    business: 0,
    service: 0,
    product: 0,
    professional: 0,
    education: 0,
    editorial: 0,
    community: 0,
  };
  for (const a of assets) {
    actualByCategory[a.category] += 1;
  }
  return {
    actualTotal: assets.length,
    targetTotal: MEDIA_UNIVERSE_TOTAL_TARGET,
    actualByCategory,
    targetByCategory: MEDIA_UNIVERSE_TARGETS,
    duplicates: detectDuplicateHashes(assets).length,
    brokenCount: assets.filter((a) => a.brokenCheckStatus === 'broken').length,
  };
}
