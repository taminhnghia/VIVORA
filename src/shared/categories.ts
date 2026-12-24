import type { Locale } from './types.ts';

export type MainCategoryCode = 'C01' | 'C02' | 'C03' | 'C04' | 'C05' | 'C06' | 'C07' | 'C08';

export type CategoryIconKey =
  | 'sparkles'
  | 'stethoscope'
  | 'leaf'
  | 'dumbbell'
  | 'salad'
  | 'heart'
  | 'graduation'
  | 'bag';

export interface CategorySubgroup {
  code: string;
  label: Record<Locale, string>;
  industryCodes: string[];
  regulated?: boolean;
}

export interface MainCategoryDef {
  code: MainCategoryCode;
  slug: string;
  iconKey: CategoryIconKey;
  domain: 'beauty' | 'health' | 'wellness' | 'fitness' | 'nutrition' | 'family' | 'education' | 'shopping';
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  searchAliases: string[];
  sortOrder: number;
  visible: boolean;
  featured: boolean;
  regulated: boolean;
  industryCodes: string[];
  subgroups: CategorySubgroup[];
  targetView: 'explore' | 'shop' | 'academy';
}

/**
 * Normalizes text for accent-insensitive, case-insensitive, cross-locale matching.
 * Strips Vietnamese combining diacritics and folds đ/Đ -> d.
 */
export function normalizeSearchText(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Lightweight token + edit-distance<=1 typo-tolerant match score.
 */
export function computeMatchScore(query: string, haystacks: string[]): number {
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return 1;
  const qTokens = qNorm.split(' ').filter(Boolean);
  const full = normalizeSearchText(haystacks.filter(Boolean).join(' '));
  if (!full) return 0;

  let score = 0;
  if (full.includes(qNorm)) score += 100;

  const hWords = full.split(' ').filter(Boolean);
  for (const tok of qTokens) {
    if (full.includes(tok)) {
      score += tok === hWords[0] ? 30 : 20;
    } else if (tok.length >= 4) {
      // Allow 1-character typo tolerance for longer tokens
      const fuzzy = hWords.some((w) => Math.abs(w.length - tok.length) <= 1 && isEditDistanceAtMostOne(tok, w));
      if (fuzzy) score += 8;
    }
  }
  return score;
}

function isEditDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

/**
 * SMP 03 Simplified 8-Group Category Architecture (C01–C08).
 * Maps 100% of existing IND01–IND36 codes plus Education & Shopping without renaming or deleting IDs.
 */
export const MAIN_CATEGORIES_8: MainCategoryDef[] = [
  {
    code: 'C01',
    slug: 'beauty',
    iconKey: 'sparkles',
    domain: 'beauty',
    label: {
      'vi-VN': 'Làm đẹp',
      en: 'Beauty',
      'zh-CN': '美容',
      'ja-JP': 'ビューティー',
      'ko-KR': '뷰티',
    },
    description: {
      'vi-VN': 'Chăm sóc da, tóc, barber, nail, mi & mày, trang điểm.',
      en: 'Skincare, hair salon, barber, nails, lash & brow, makeup.',
      'zh-CN': '护肤、美发、理发、美甲、美睫与彩妆造型。',
      'ja-JP': 'スキンケア、ヘアサロン、バーバー、ネイル、まつ毛・眉、メイク。',
      'ko-KR': '스킨케어, 헤어, 바버, 네일, 속눈썹·브로우, 메이크업.',
    },
    searchAliases: ['beauty', 'lam dep', 'skincare', 'da', 'facial', 'toc', 'hair', 'barber', 'nail', 'lash', 'brow', 'makeup', '美容', 'ビューティー', '뷰티'],
    sortOrder: 1,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND02', 'IND03', 'IND04', 'IND05', 'IND06', 'IND07', 'IND08'],
    subgroups: [
      {
        code: 'C01.1',
        label: { 'vi-VN': 'Da & Facial', en: 'Skincare & Facial', 'zh-CN': '护肤面部', 'ja-JP': 'スキンケア', 'ko-KR': '스킨케어' },
        industryCodes: ['IND02'],
      },
      {
        code: 'C01.2',
        label: { 'vi-VN': 'Tóc, Barber & Nail', en: 'Hair, Barber & Nail', 'zh-CN': '美发美甲', 'ja-JP': 'ヘア・ネイル', 'ko-KR': '헤어·네일' },
        industryCodes: ['IND03', 'IND04', 'IND05', 'IND06', 'IND07'],
      },
      {
        code: 'C01.3',
        label: { 'vi-VN': 'Thẩm mỹ chuyên sâu (Kiểm soát)', en: 'Aesthetic Procedures (Regulated)', 'zh-CN': '医美光电(受监管)', 'ja-JP': '美容医療(審査制)', 'ko-KR': '에스테틱 시술(규제)' },
        industryCodes: ['IND08'],
        regulated: true,
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C02',
    slug: 'health',
    iconKey: 'stethoscope',
    domain: 'health',
    label: {
      'vi-VN': 'Sức khỏe',
      en: 'Health',
      'zh-CN': '健康医疗',
      'ja-JP': 'ヘルス',
      'ko-KR': '헬스',
    },
    description: {
      'vi-VN': 'Danh mục y tế có kiểm soát — yêu cầu xác minh pháp lý trước khi kích hoạt đặt lịch.',
      en: 'Regulated healthcare directory — requires verified licensing before booking opens.',
      'zh-CN': '受监管医疗服务目录——需完成资质核验后方可预约。',
      'ja-JP': '審査制の医療カテゴリ — 予約開始には法定資格の認証が必要です。',
      'ko-KR': '규제 대상 의료 카테고리 — 예약 전 법적 인허가 검증이 필요합니다.',
    },
    searchAliases: ['health', 'suc khoe', 'clinic', 'phong kham', 'dental', 'nha khoa', 'dermatology', 'da lieu', 'pharmacy', 'nha thuoc', 'physio', 'vat ly tri lieu', 'ent', 'eye', 'lab', '健康', 'ヘルス', '헬스'],
    sortOrder: 2,
    visible: true,
    featured: true,
    regulated: true,
    industryCodes: ['IND09', 'IND10', 'IND11', 'IND12', 'IND13', 'IND14', 'IND15', 'IND16'],
    subgroups: [
      {
        code: 'C02.1',
        label: { 'vi-VN': 'Phòng khám & Chuyên khoa', en: 'Clinics & Specialties', 'zh-CN': '诊所与专科', 'ja-JP': 'クリニック・専門科', 'ko-KR': '의원·전문과' },
        industryCodes: ['IND09', 'IND10', 'IND11', 'IND12', 'IND13'],
        regulated: true,
      },
      {
        code: 'C02.2',
        label: { 'vi-VN': 'Xét nghiệm, Nhà thuốc & Phục hồi', en: 'Diagnostics, Pharmacy & Physio', 'zh-CN': '检验、药房与理疗', 'ja-JP': '検査・薬局・理学療法', 'ko-KR': '진단·약국·물리치료' },
        industryCodes: ['IND14', 'IND15', 'IND16'],
        regulated: true,
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C03',
    slug: 'wellness',
    iconKey: 'leaf',
    domain: 'wellness',
    label: {
      'vi-VN': 'Wellness',
      en: 'Wellness',
      'zh-CN': '康养',
      'ja-JP': 'ウェルネス',
      'ko-KR': '웰니스',
    },
    description: {
      'vi-VN': 'Spa thư giãn, massage, thiền định, giấc ngủ, tinh thần và nghỉ dưỡng retreat.',
      en: 'Spa sanctuaries, massage, meditation, sleep care, mental wellness, and retreats.',
      'zh-CN': '水疗SPA、舒缓按摩、冥想、睡眠、心理健康与康养静修。',
      'ja-JP': 'スパ、マッサージ、瞑想、睡眠、メンタルウェルネス、リトリート。',
      'ko-KR': '스파, 마사지, 명상, 수면, 멘탈 웰니스, 리트리트.',
    },
    searchAliases: ['wellness', 'spa', 'massage', 'thu gian', 'thien', 'meditation', 'sleep', 'giac ngu', 'retreat', 'nghi duong', 'mental', 'tinh than', 'recovery', 'phuc hoi', '康养', 'ウェルネス', '웰니스'],
    sortOrder: 3,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND01', 'IND22', 'IND23', 'IND24', 'IND25', 'IND26', 'IND27', 'IND28'],
    subgroups: [
      {
        code: 'C03.1',
        label: { 'vi-VN': 'Spa, Massage & Phục hồi', en: 'Spa, Massage & Recovery', 'zh-CN': 'SPA按摩与恢复', 'ja-JP': 'スパ・回復ケア', 'ko-KR': '스파·회복' },
        industryCodes: ['IND01', 'IND22', 'IND23'],
      },
      {
        code: 'C03.2',
        label: { 'vi-VN': 'Thiền, Giấc ngủ & Retreat', en: 'Mindfulness, Sleep & Retreat', 'zh-CN': '正念睡眠与静修', 'ja-JP': '瞑想・睡眠・リトリート', 'ko-KR': '명상·수면·리트리트' },
        industryCodes: ['IND24', 'IND25', 'IND26', 'IND27', 'IND28'],
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C04',
    slug: 'fitness',
    iconKey: 'dumbbell',
    domain: 'fitness',
    label: {
      'vi-VN': 'Thể hình',
      en: 'Fitness',
      'zh-CN': '运动健身',
      'ja-JP': 'フィットネス',
      'ko-KR': '피트니스',
    },
    description: {
      'vi-VN': 'Gym, Yoga, Pilates, huấn luyện cá nhân và lớp vận động năng lượng.',
      en: 'Gym, Yoga, Pilates, personal training, and energetic dance fitness.',
      'zh-CN': '健身房、瑜伽、普拉提、私教训练与舞蹈健身。',
      'ja-JP': 'ジム、ヨガ、ピラティス、パーソナルトレーニング、ダンス。',
      'ko-KR': '짐, 요가, 필라테스, PT, 댄스 피트니스.',
    },
    searchAliases: ['fitness', 'the hinh', 'gym', 'yoga', 'pilates', 'pt', 'personal training', 'huan luyen', 'dance', 'tap luyen', '健身', 'フィットネス', '피트니스'],
    sortOrder: 4,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND17', 'IND18', 'IND19', 'IND20', 'IND21'],
    subgroups: [
      {
        code: 'C04.1',
        label: { 'vi-VN': 'Yoga & Pilates', en: 'Yoga & Pilates', 'zh-CN': '瑜伽与普拉提', 'ja-JP': 'ヨガ・ピラティス', 'ko-KR': '요가·필라테스' },
        industryCodes: ['IND18', 'IND19'],
      },
      {
        code: 'C04.2',
        label: { 'vi-VN': 'Gym, PT & Dance', en: 'Gym, PT & Dance', 'zh-CN': '健身私教舞蹈', 'ja-JP': 'ジム・PT・ダンス', 'ko-KR': '짐·PT·댄스' },
        industryCodes: ['IND17', 'IND20', 'IND21'],
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C05',
    slug: 'nutrition',
    iconKey: 'salad',
    domain: 'nutrition',
    label: {
      'vi-VN': 'Dinh dưỡng',
      en: 'Nutrition',
      'zh-CN': '营养膳食',
      'ja-JP': '栄養',
      'ko-KR': '영양',
    },
    description: {
      'vi-VN': 'Tư vấn dinh dưỡng, thực đơn lành mạnh và nhóm bổ sung có kiểm soát.',
      en: 'Nutrition coaching, healthy food plans, and regulated supplement guidance.',
      'zh-CN': '营养咨询、健康膳食计划及受监管膳食补充指导。',
      'ja-JP': '栄養コーチング、ヘルシーフード、審査制サプリメント情報。',
      'ko-KR': '영양 코칭, 건강식단, 규제 대상 건강기능식품 안내.',
    },
    searchAliases: ['nutrition', 'dinh duong', 'food', 'thuc pham', 'healthy', 'meal', 'diet', 'supplement', 'bo sung', '营养', '栄養', '영양'],
    sortOrder: 5,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND29', 'IND30', 'IND31'],
    subgroups: [
      {
        code: 'C05.1',
        label: { 'vi-VN': 'Dinh dưỡng & Thực phẩm sạch', en: 'Nutrition & Healthy Food', 'zh-CN': '营养与健康饮食', 'ja-JP': '栄養・健康食', 'ko-KR': '영양·건강식' },
        industryCodes: ['IND29', 'IND30'],
      },
      {
        code: 'C05.2',
        label: { 'vi-VN': 'Thực phẩm bổ sung (Kiểm soát)', en: 'Supplements (Regulated)', 'zh-CN': '膳食补充(受监管)', 'ja-JP': 'サプリ(審査制)', 'ko-KR': '건강기능식품(규제)' },
        industryCodes: ['IND31'],
        regulated: true,
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C06',
    slug: 'family-care',
    iconKey: 'heart',
    domain: 'family',
    label: {
      'vi-VN': 'Gia đình',
      en: 'Family Care',
      'zh-CN': '家庭照护',
      'ja-JP': 'ファミリーケア',
      'ko-KR': '패밀리 케어',
    },
    description: {
      'vi-VN': 'Chăm sóc mẹ và bé, người cao tuổi và dịch vụ chăm sóc tại nhà.',
      en: 'Mother & baby care, senior companionship, and non-clinical home care.',
      'zh-CN': '母婴护理、长者照护与非医疗上门护理服务。',
      'ja-JP': 'マタニティ・ベビー、シニアケア、非医療ホームケア。',
      'ko-KR': '산모·베이비 케어, 시니어 케어, 비의료 홈케어.',
    },
    searchAliases: ['family', 'gia dinh', 'mother', 'me va be', 'baby', 'senior', 'nguoi cao tuoi', 'home care', 'tai nha', '家庭', 'ファミリー', '패밀리'],
    sortOrder: 6,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND32', 'IND33', 'IND34'],
    subgroups: [
      {
        code: 'C06.1',
        label: { 'vi-VN': 'Mẹ & Bé', en: 'Mother & Baby', 'zh-CN': '母婴护理', 'ja-JP': '母子ケア', 'ko-KR': '산모·베이비' },
        industryCodes: ['IND32'],
      },
      {
        code: 'C06.2',
        label: { 'vi-VN': 'Người cao tuổi & Tại nhà', en: 'Senior & Home Care', 'zh-CN': '长者与上门护理', 'ja-JP': 'シニア・ホームケア', 'ko-KR': '시니어·홈케어' },
        industryCodes: ['IND33', 'IND34'],
      },
    ],
    targetView: 'explore',
  },
  {
    code: 'C07',
    slug: 'education',
    iconKey: 'graduation',
    domain: 'education',
    label: {
      'vi-VN': 'Đào tạo',
      en: 'Education',
      'zh-CN': '学院培训',
      'ja-JP': 'アカデミー',
      'ko-KR': '아카데미',
    },
    description: {
      'vi-VN': '8 học viện chuyên ngành, LMS, chứng chỉ QR và cơ hội nghề nghiệp.',
      en: '8 specialty academies, LMS, verifiable QR credentials, and careers.',
      'zh-CN': '8大专业学院、LMS在线学习、QR证书核验与职业发展。',
      'ja-JP': '8専門アカデミー、LMS学習、QR資格検証、キャリア支援。',
      'ko-KR': '8개 전문 아카데미, LMS 학습, QR 자격 검증, 커리어.',
    },
    searchAliases: ['education', 'dao tao', 'academy', 'hoc vien', 'course', 'khoa hoc', 'certificate', 'chung chi', 'career', 'tuyen dung', 'job', 'viec lam', 'qr', 'lms', '培训', 'アカデミー', '아카데미'],
    sortOrder: 7,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: [],
    subgroups: [
      {
        code: 'C07.1',
        label: { 'vi-VN': 'Khóa học & Học viện', en: 'Courses & Academies', 'zh-CN': '课程与学院', 'ja-JP': '講座・アカデミー', 'ko-KR': '강의·아카데미' },
        industryCodes: [],
      },
      {
        code: 'C07.2',
        label: { 'vi-VN': 'Chứng chỉ QR & Nghề nghiệp', en: 'QR Credentials & Careers', 'zh-CN': 'QR证书与就业', 'ja-JP': 'QR資格・キャリア', 'ko-KR': 'QR 자격·커리어' },
        industryCodes: [],
      },
    ],
    targetView: 'academy',
  },
  {
    code: 'C08',
    slug: 'shopping',
    iconKey: 'bag',
    domain: 'shopping',
    label: {
      'vi-VN': 'Mua sắm',
      en: 'Shopping',
      'zh-CN': '精选商城',
      'ja-JP': 'ショップ',
      'ko-KR': '쇼핑',
    },
    description: {
      'vi-VN': 'Mỹ phẩm chính hãng, dưỡng da botanical và vật tư chuyên nghiệp B2B.',
      en: 'Authentic cosmetics, botanical skincare, and B2B salon supplies.',
      'zh-CN': '正品美妆护肤、植萃精华及B2B专业设备耗材。',
      'ja-JP': '正規コスメ、ボタニカルスキンケア、B2Bサロン資材。',
      'ko-KR': '정품 코스메틱, 보태니컬 스킨케어, B2B 전문 장비.',
    },
    searchAliases: ['shop', 'shopping', 'mua sam', 'product', 'san pham', 'serum', 'cream', 'kem', 'my pham', 'cosmetics', 'b2b', 'equipment', 'thiet bi', '商城', 'ショップ', '쇼핑'],
    sortOrder: 8,
    visible: true,
    featured: true,
    regulated: false,
    industryCodes: ['IND35', 'IND36'],
    subgroups: [
      {
        code: 'C08.1',
        label: { 'vi-VN': 'Mỹ phẩm & Dưỡng da', en: 'Cosmetics & Skincare', 'zh-CN': '美妆与护肤', 'ja-JP': 'コスメ・スキンケア', 'ko-KR': '코스메틱·스킨케어' },
        industryCodes: ['IND35'],
      },
      {
        code: 'C08.2',
        label: { 'vi-VN': 'Thiết bị & Vật tư B2B', en: 'B2B Equipment & Supplies', 'zh-CN': 'B2B设备耗材', 'ja-JP': 'B2B機器・資材', 'ko-KR': 'B2B 장비·소모품' },
        industryCodes: ['IND36'],
      },
    ],
    targetView: 'shop',
  },
];

export function findMainCategoryForIndustry(industryCode: string): MainCategoryDef | undefined {
  return MAIN_CATEGORIES_8.find((cat) => cat.industryCodes.includes(industryCode));
}

export function mapDomainToCategoryCode(domain: string): MainCategoryCode {
  switch (domain) {
    case 'beauty':
      return 'C01';
    case 'health':
      return 'C02';
    case 'wellness':
      return 'C03';
    case 'fitness':
      return 'C04';
    case 'nutrition':
      return 'C05';
    case 'family':
      return 'C06';
    case 'education':
      return 'C07';
    case 'commerce':
    case 'shopping':
      return 'C08';
    default:
      return 'C03';
  }
}
