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
  sourcePath: string;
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
 * Curated canonical verified asset registry synchronized between
 * /src/assets/images/ (sourcePath) and /public/images/ (served url).
 * SHA-256 prefixes match actual binary bytes on disk.
 * Actual count (14) is strictly reported separately from the 3,200 expansion target.
 */
export const CURATED_MEDIA_ASSETS: MediaAssetRecord[] = [
  {
    id: 'med_hero_sanctuary_01',
    category: 'banner',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_hero_sanctuary_1798098545762.jpg',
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
    sha256Prefix: '6e042ae746ca',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_facial_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_facial_1798098545313.jpg',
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
    sha256Prefix: 'b44a76213eb9',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_massage_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_massage_1798098547249.jpg',
    url: '/images/vivora_service_massage_1798098547249.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Không gian massage thư giãn thảo mộc với khăn linen ấm',
      en: 'Botanical herbal massage ritual table with warm linen towels',
      'zh-CN': '配备温热亚麻毛巾的草本芳疗按摩床',
      'ja-JP': '温かいリネンを備えたハーブマッサージ施術ベッド',
      'ko-KR': '따뜻한 리ネン 타월이 놓인 허브 마사지 룸',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'b1be0ded4367',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_pilates_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_pilates_1798098547565.jpg',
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
    sha256Prefix: 'ae95bcf743ba',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_prod_serum_01',
    category: 'product',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_product_serum_1798098547053.jpg',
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
    sha256Prefix: 'b4e22a49374d',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_prod_cream_01',
    category: 'product',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_product_cream_1798098547296.jpg',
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
    sha256Prefix: 'cd492f44220f',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_brand_og_01',
    category: 'editorial',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_thumbnail_og_v2_1798282984266.jpg',
    url: '/images/vivora_og_thumbnail.jpg',
    dimensions: '1408x768',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Ảnh bìa chia sẻ VIVORA trên nền xanh ngọc với chai serum trơn và lá ô liu',
      en: 'VIVORA editorial social share thumbnail with emerald backdrop and unlabelled botanical serum',
      'zh-CN': 'VIVORA 祖母绿背景与无标植物精华社交分享封面',
      'ja-JP': 'VIVORA エメラルド背景とボタニカルセラムのSNSサムネイル',
      'ko-KR': 'VIVORA 에메랄드 배경과 보태니컬 세럼 SNS 썸네일',
    },
    attribution: 'VIVORA Brand Studio (Official Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'e09a9d88b32b',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_brand_avatar_01',
    category: 'banner',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_avatar_v2_1798282982039.jpg',
    url: '/images/vivora_brand_avatar.jpg',
    dimensions: '1024x1024',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Biểu trưng avatar chữ V lá thảo mộc xanh ngọc ánh vàng champagne của VIVORA',
      en: 'VIVORA botanical V monogram brand avatar in emerald and champagne gold',
      'zh-CN': 'VIVORA 祖母绿香槟金植物V字品牌头像',
      'ja-JP': 'VIVORA エメラルド＆シャンパンゴールドのVボタニカルアバター',
      'ko-KR': 'VIVORA 에메랄드 & 샴페인 골드 V 보태니컬 브랜드 아바타',
    },
    attribution: 'VIVORA Brand Studio (Official Identity)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'c13044c8470e',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_brand_logo_01',
    category: 'banner',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_logo_full_1798282982348.jpg',
    url: '/images/vivora_logo_full.jpg',
    dimensions: '1408x768',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Logo thương hiệu đầy đủ VIVORA trên nền kem ngà sang trọng',
      en: 'VIVORA full horizontal serif wordmark and botanical V logo on warm ivory',
      'zh-CN': 'VIVORA 暖象牙白底完整横版品牌标识',
      'ja-JP': 'VIVORA アイボリー背景のフルロゴ＆ワードマーク',
      'ko-KR': 'VIVORA 아이보리 배경 전체 가로형 브랜드 로고',
    },
    attribution: 'VIVORA Brand Studio (Official Identity)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'd4d53711bff0',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_brand_favicon_01',
    category: 'banner',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_favicon_mark_1798282984968.jpg',
    url: '/images/vivora_favicon_mark.jpg',
    dimensions: '1024x1024',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Biểu tượng favicon chữ V và giọt tinh chất tối giản của VIVORA',
      en: 'VIVORA simplified bold V and ivory droplet favicon mark',
      'zh-CN': 'VIVORA 简约加粗V字与象牙白水滴网站图标',
      'ja-JP': 'VIVORA シンプルなV＆ドロップのファビコンマーク',
      'ko-KR': 'VIVORA 심플 V & 드롭 파비콘 마크',
    },
    attribution: 'VIVORA Brand Studio (Official Identity)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'd1654e5e96d6',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_hair_spa_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_hair_spa_1798272912394.jpg',
    url: '/images/vivora_service_hair_spa.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Phòng gội dưỡng sinh và chăm sóc da đầu thảo mộc tối giản',
      en: 'Minimalist botanical head and hair spa room with travertine basin',
      'zh-CN': '配备天然洞石水盆的极简草本头疗室',
      'ja-JP': '天然石シンクを備えたボタニカルヘッドスパルーム',
      'ko-KR': '천연석 세면대가 있는 미니멀 보태니컬 헤드스파 룸',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: '4c41f6ad72c6',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_nail_studio_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_nail_studio_1798272913909.jpg',
    url: '/images/vivora_service_nail_studio.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Không gian nail studio tối giản với bàn đá uốn cong và tường xanh xám dịu',
      en: 'Minimalist nail care studio with curved travertine desk and sage walls',
      'zh-CN': '配备弧形洞石美甲桌与鼠尾草绿墙面的美甲空间',
      'ja-JP': '曲線トラバーチンテーブルとセージ壁のネイルスタジオ',
      'ko-KR': '곡선 트래버틴 테이블과 세이지 벽면의 네일 스튜디오',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'cc45b67717d9',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_svc_yoga_01',
    category: 'service',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_service_yoga_wellness_1798272913731.jpg',
    url: '/images/vivora_service_yoga_wellness.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Phòng tập Yoga và thiền chánh niệm với cửa vòm đón nắng sớm',
      en: 'Sunlit minimalist yoga and mindfulness studio with arched garden window',
      'zh-CN': '拥有拱形花园窗与自然晨光的极简瑜伽冥想室',
      'ja-JP': 'アーチ窓から朝の光が差し込むヨガ・マインドフルネススタジオ',
      'ko-KR': '아치형 정원 창으로 아침 햇살이 드는 요가 스튜디오',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: '8d122e724f19',
    brokenCheckStatus: 'ok',
  },
  {
    id: 'med_edu_workshop_01',
    category: 'education',
    source: 'generated_ai_studio',
    license: 'VIVORA Internal Generated Asset License',
    sourcePath: 'src/assets/images/vivora_academy_workshop_1798272913928.jpg',
    url: '/images/vivora_academy_workshop.jpg',
    dimensions: '1200x900',
    mimeType: 'image/jpeg',
    altText: {
      'vi-VN': 'Lớp học thực hành pha chế thảo mộc tại học viện VIVORA Academy',
      en: 'Botanical formulation practical workshop at VIVORA Academy',
      'zh-CN': 'VIVORA 学院植物配方实训工作坊',
      'ja-JP': 'VIVORA アカデミーのボタニカル処方ワークショップ',
      'ko-KR': 'VIVORA 아카데미 보태니컬 포뮬레이션 실습 워크숍',
    },
    attribution: 'VIVORA Creative Studio (Synthetic Editorial)',
    moderationStatus: 'approved',
    isSynthetic: true,
    sha256Prefix: 'c6cd7056b2be',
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
