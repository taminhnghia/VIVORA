import type { FeatureFlag, Locale, MembershipTier, RoleDefinition } from './types.ts';

export const SUPPORTED_LOCALES: { code: Locale; label: string; short: string }[] = [
  { code: 'vi-VN', label: 'Tiếng Việt', short: 'VI' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'zh-CN', label: '简体中文', short: '中文' },
  { code: 'ja-JP', label: '日本語', short: '日本語' },
  { code: 'ko-KR', label: '한국어', short: '한국어' },
];

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'classic',
    name: { 'vi-VN': 'Classic', en: 'Classic', 'zh-CN': '经典', 'ja-JP': 'クラシック', 'ko-KR': '클래식' },
    minAnnualSpendVnd: 0,
    multiplier: 1.0,
    discountPercent: 0,
    benefits: {
      'vi-VN': ['Tích điểm 1x trên giao dịch hợp lệ', 'Truy cập My Life 360 cơ bản', 'Nhắc lịch hẹn thông minh'],
      en: ['1x points on eligible spending', 'Core My Life 360 tracker', 'Smart appointment reminders'],
      'zh-CN': ['合格消费享1倍积分', '基础 My Life 360 管理', '智能预约提醒'],
      'ja-JP': ['対象決済で1倍ポイント付与', '基本 My Life 360 記録', 'スマート予約リマインダー'],
      'ko-KR': ['적격 결제 시 1배 포인트 적립', '기본 My Life 360 관리', '스마트 예약 알림'],
    },
  },
  {
    id: 'silver',
    name: { 'vi-VN': 'Silver', en: 'Silver', 'zh-CN': '白银', 'ja-JP': 'シルバー', 'ko-KR': '실버' },
    minAnnualSpendVnd: 5_000_000,
    multiplier: 1.1,
    discountPercent: 3,
    benefits: {
      'vi-VN': ['Tích điểm 1.1x', 'Ưu đãi thành viên 3% dịch vụ đủ điều kiện', 'Quà sinh nhật thành viên'],
      en: ['1.1x points multiplier', '3% member discount on eligible services', 'Birthday gift voucher'],
      'zh-CN': ['1.1倍积分加速', '合格服务享3%会员礼遇', '生日专属礼券'],
      'ja-JP': ['1.1倍ポイント倍率', '対象サービス3%メンバー割引', 'バースデーギフト'],
      'ko-KR': ['1.1배 포인트 적립', '적격 서비스 3% 멤버 할인', '생일 기프트 바우처'],
    },
  },
  {
    id: 'gold',
    name: { 'vi-VN': 'Gold', en: 'Gold', 'zh-CN': '黄金', 'ja-JP': 'ゴールド', 'ko-KR': '골드' },
    minAnnualSpendVnd: 15_000_000,
    multiplier: 1.25,
    discountPercent: 5,
    benefits: {
      'vi-VN': ['Tích điểm 1.25x', 'Ưu đãi 5% dịch vụ làm đẹp & wellness', 'Đổi quà ưu tiên trong Rewards'],
      en: ['1.25x points multiplier', '5% discount on beauty & wellness', 'Priority Rewards redemption'],
      'zh-CN': ['1.25倍积分加速', '美容与康养享5%礼遇', '优先兑换积分好礼'],
      'ja-JP': ['1.25倍ポイント倍率', '美容・ウェルネス5%割引', '優先リワード交換'],
      'ko-KR': ['1.25배 포인트 적립', '뷰티 및 웰니스 5% 할인', '우선 리워드 교환'],
    },
  },
  {
    id: 'platinum',
    name: { 'vi-VN': 'Platinum', en: 'Platinum', 'zh-CN': '铂金', 'ja-JP': 'プラチナ', 'ko-KR': '플래티넘' },
    minAnnualSpendVnd: 30_000_000,
    multiplier: 1.5,
    discountPercent: 8,
    benefits: {
      'vi-VN': ['Tích điểm 1.5x', 'Ưu đãi 8% dịch vụ hợp lệ', 'Ưu đãi chia sẻ lợi ích gia đình'],
      en: ['1.5x points multiplier', '8% discount on eligible services', 'Shared eligible family benefits'],
      'zh-CN': ['1.5倍积分加速', '合格服务享8%礼遇', '家庭成员共享合格权益'],
      'ja-JP': ['1.5倍ポイント倍率', '対象サービス8%割引', '家族対象特典シェア'],
      'ko-KR': ['1.5배 포인트 적립', '적격 서비스 8% 할인', '가족 적격 혜택 공유'],
    },
  },
  {
    id: 'diamond',
    name: { 'vi-VN': 'Diamond', en: 'Diamond', 'zh-CN': '钻石', 'ja-JP': 'ダイヤモンド', 'ko-KR': '다이아몬드' },
    minAnnualSpendVnd: 60_000_000,
    multiplier: 1.75,
    discountPercent: 10,
    benefits: {
      'vi-VN': ['Tích điểm 1.75x', 'Ưu đãi 10% dịch vụ hợp lệ', 'Lời mời sự kiện cộng đồng riêng'],
      en: ['1.75x points multiplier', '10% discount on eligible services', 'Private community event invites'],
      'zh-CN': ['1.75倍积分加速', '合格服务享10%礼遇', '私享社区活动邀约'],
      'ja-JP': ['1.75倍ポイント倍率', '対象サービス10%割引', '限定コミュニティ招待'],
      'ko-KR': ['1.75배 포인트 적립', '적격 서비스 10% 할인', '프라이빗 커뮤니티 초대'],
    },
  },
  {
    id: 'elite',
    name: { 'vi-VN': 'Elite', en: 'Elite', 'zh-CN': '尊享', 'ja-JP': 'エリート', 'ko-KR': '엘리트' },
    minAnnualSpendVnd: 100_000_000,
    multiplier: 2.0,
    discountPercent: 12,
    benefits: {
      'vi-VN': ['Tích điểm 2x', 'Ưu đãi 12% dịch vụ hợp lệ', 'Hỗ trợ Concierge phi y khoa riêng'],
      en: ['2x points multiplier', '12% discount on eligible services', 'Dedicated non-clinical concierge'],
      'zh-CN': ['2倍积分加速', '合格服务享12%礼遇', '专属非医疗礼宾服务'],
      'ja-JP': ['2倍ポイント倍率', '対象サービス12%割引', '専任コンシェルジュ（非医療）'],
      'ko-KR': ['2배 포인트 적립', '적격 서비스 12% 할인', '전담 비의료 컨시어지'],
    },
  },
];

export const SUBSCRIPTION_PASSES = [
  { id: 'life_pass', code: 'LIFE', title: 'Life Pass', priceVnd: 490_000, status: 'demo_only' },
  { id: 'beauty_pass', code: 'BEAUTY', title: 'Beauty Pass', priceVnd: 690_000, status: 'demo_only' },
  { id: 'fit_pass', code: 'FIT', title: 'Fit Pass', priceVnd: 590_000, status: 'demo_only' },
  { id: 'wellness_pass', code: 'WELLNESS', title: 'Wellness Pass', priceVnd: 790_000, status: 'demo_only' },
  { id: 'family_pass', code: 'FAMILY', title: 'Family Pass', priceVnd: 1_290_000, status: 'demo_only' },
  { id: 'signature_pass', code: 'SIGNATURE', title: 'Signature Pass', priceVnd: 1_990_000, status: 'demo_only' },
] as const;

export interface IndustryDef {
  code: string;
  label: Record<Locale, string>;
  domain: 'beauty' | 'wellness' | 'fitness' | 'nutrition' | 'health' | 'commerce';
  active: boolean;
  regulated: boolean;
}

export const INDUSTRIES_36: IndustryDef[] = [
  { code: 'IND01', label: { 'vi-VN': 'Spa & Thư giãn', en: 'Spa', 'zh-CN': '水疗SPA', 'ja-JP': 'スパ', 'ko-KR': '스파' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND02', label: { 'vi-VN': 'Chăm sóc da', en: 'Skincare', 'zh-CN': '护肤护理', 'ja-JP': 'スキンケア', 'ko-KR': '스킨케어' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND03', label: { 'vi-VN': 'Tóc & Salon', en: 'Hair Salon', 'zh-CN': '美发沙龙', 'ja-JP': 'ヘアサロン', 'ko-KR': '헤어살롱' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND04', label: { 'vi-VN': 'Barber nam', en: 'Barber', 'zh-CN': '男士理发', 'ja-JP': 'バーバー', 'ko-KR': '바버샵' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND05', label: { 'vi-VN': 'Nail & Chăm sóc móng', en: 'Nail', 'zh-CN': '美甲', 'ja-JP': 'ネイル', 'ko-KR': '네일' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND06', label: { 'vi-VN': 'Mi & Mày', en: 'Lash & Brow', 'zh-CN': '美睫眉艺', 'ja-JP': 'アイラッシュ・眉', 'ko-KR': '속눈썹·브로우' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND07', label: { 'vi-VN': 'Trang điểm', en: 'Makeup', 'zh-CN': '彩妆造型', 'ja-JP': 'メイクアップ', 'ko-KR': '메이크업' }, domain: 'beauty', active: true, regulated: false },
  { code: 'IND08', label: { 'vi-VN': 'Thẩm mỹ công nghệ cao', en: 'Aesthetic Services', 'zh-CN': '医美光电', 'ja-JP': '美容医療', 'ko-KR': '에스테틱' }, domain: 'beauty', active: false, regulated: true },
  { code: 'IND09', label: { 'vi-VN': 'Phòng khám đa khoa', en: 'General Clinic', 'zh-CN': '全科诊所', 'ja-JP': '一般クリニック', 'ko-KR': '일반의원' }, domain: 'health', active: false, regulated: true },
  { code: 'IND10', label: { 'vi-VN': 'Nha khoa', en: 'Dental', 'zh-CN': '牙科护理', 'ja-JP': '歯科', 'ko-KR': '치과' }, domain: 'health', active: false, regulated: true },
  { code: 'IND11', label: { 'vi-VN': 'Da liễu lâm sàng', en: 'Dermatology', 'zh-CN': '皮肤临床', 'ja-JP': '皮膚科', 'ko-KR': '피부과' }, domain: 'health', active: false, regulated: true },
  { code: 'IND12', label: { 'vi-VN': 'Chăm sóc mắt', en: 'Eye Care', 'zh-CN': '眼科护理', 'ja-JP': '眼科ケア', 'ko-KR': '안과케어' }, domain: 'health', active: false, regulated: true },
  { code: 'IND13', label: { 'vi-VN': 'Tai Mũi Họng', en: 'ENT', 'zh-CN': '耳鼻喉科', 'ja-JP': '耳鼻咽喉科', 'ko-KR': '이비인후과' }, domain: 'health', active: false, regulated: true },
  { code: 'IND14', label: { 'vi-VN': 'Xét nghiệm chẩn đoán', en: 'Diagnostic Lab', 'zh-CN': '检验中心', 'ja-JP': '検査ラボ', 'ko-KR': '진단검사' }, domain: 'health', active: false, regulated: true },
  { code: 'IND15', label: { 'vi-VN': 'Nhà thuốc', en: 'Pharmacy', 'zh-CN': '药房', 'ja-JP': '薬局', 'ko-KR': '약국' }, domain: 'health', active: false, regulated: true },
  { code: 'IND16', label: { 'vi-VN': 'Vật lý trị liệu', en: 'Physiotherapy', 'zh-CN': '物理治疗', 'ja-JP': '理学療法', 'ko-KR': '물리치료' }, domain: 'health', active: false, regulated: true },
  { code: 'IND17', label: { 'vi-VN': 'Phòng Gym', en: 'Gym', 'zh-CN': '健身房', 'ja-JP': 'ジム', 'ko-KR': '피트니스' }, domain: 'fitness', active: true, regulated: false },
  { code: 'IND18', label: { 'vi-VN': 'Yoga', en: 'Yoga', 'zh-CN': '瑜伽', 'ja-JP': 'ヨガ', 'ko-KR': '요가' }, domain: 'fitness', active: true, regulated: false },
  { code: 'IND19', label: { 'vi-VN': 'Pilates', en: 'Pilates', 'zh-CN': '普拉提', 'ja-JP': 'ピラティス', 'ko-KR': '필라테스' }, domain: 'fitness', active: true, regulated: false },
  { code: 'IND20', label: { 'vi-VN': 'Huấn luyện cá nhân', en: 'Personal Training', 'zh-CN': '私教训练', 'ja-JP': 'パーソナルトレーニング', 'ko-KR': 'PT' }, domain: 'fitness', active: true, regulated: false },
  { code: 'IND21', label: { 'vi-VN': 'Dance Fitness', en: 'Dance Fitness', 'zh-CN': '舞蹈健身', 'ja-JP': 'ダンスフィットネス', 'ko-KR': '댄스피트니스' }, domain: 'fitness', active: true, regulated: false },
  { code: 'IND22', label: { 'vi-VN': 'Phục hồi thể thao', en: 'Sports Recovery', 'zh-CN': '运动恢复', 'ja-JP': 'スポーツリカバリー', 'ko-KR': '스포츠회복' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND23', label: { 'vi-VN': 'Massage trị liệu nhẹ', en: 'Massage', 'zh-CN': '舒缓按摩', 'ja-JP': 'マッサージ', 'ko-KR': '마사지' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND24', label: { 'vi-VN': 'Thiền định', en: 'Meditation', 'zh-CN': '冥想', 'ja-JP': '瞑想', 'ko-KR': '명상' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND25', label: { 'vi-VN': 'Chăm sóc giấc ngủ', en: 'Sleep Wellness', 'zh-CN': '睡眠管理', 'ja-JP': '睡眠ウェルネス', 'ko-KR': '수면웰니스' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND26', label: { 'vi-VN': 'Sức khỏe tinh thần', en: 'Mental Wellness', 'zh-CN': '心理健康', 'ja-JP': 'メンタルウェルネス', 'ko-KR': '멘탈웰니스' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND27', label: { 'vi-VN': 'Nghỉ dưỡng Retreat', en: 'Retreat', 'zh-CN': '康养静修', 'ja-JP': 'リトリート', 'ko-KR': '리트리트' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND28', label: { 'vi-VN': 'Du lịch sức khỏe', en: 'Wellness Tourism', 'zh-CN': '康养旅行', 'ja-JP': 'ウェルネスツーリズム', 'ko-KR': '웰니스여행' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND29', label: { 'vi-VN': 'Dinh dưỡng', en: 'Nutrition', 'zh-CN': '营养咨询', 'ja-JP': '栄養', 'ko-KR': '영양' }, domain: 'nutrition', active: true, regulated: false },
  { code: 'IND30', label: { 'vi-VN': 'Thực phẩm lành mạnh', en: 'Healthy Food', 'zh-CN': '健康饮食', 'ja-JP': 'ヘルシーフード', 'ko-KR': '건강식품' }, domain: 'nutrition', active: true, regulated: false },
  { code: 'IND31', label: { 'vi-VN': 'Thực phẩm bổ sung', en: 'Supplements', 'zh-CN': '膳食营养', 'ja-JP': 'サプリメント', 'ko-KR': '건강기능식품' }, domain: 'nutrition', active: false, regulated: true },
  { code: 'IND32', label: { 'vi-VN': 'Mẹ và bé', en: 'Mother & Baby', 'zh-CN': '母婴护理', 'ja-JP': 'マタニティ・ベビー', 'ko-KR': '산모·베이비' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND33', label: { 'vi-VN': 'Chăm sóc người cao tuổi', en: 'Senior Care', 'zh-CN': '长者照护', 'ja-JP': 'シニアケア', 'ko-KR': '시니어케어' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND34', label: { 'vi-VN': 'Chăm sóc tại nhà', en: 'Home Care', 'zh-CN': '上门护理', 'ja-JP': 'ホームケア', 'ko-KR': '홈케어' }, domain: 'wellness', active: true, regulated: false },
  { code: 'IND35', label: { 'vi-VN': 'Mỹ phẩm chính hãng', en: 'Cosmetics', 'zh-CN': '美妆护肤品', 'ja-JP': 'コスメ', 'ko-KR': '코스메틱' }, domain: 'commerce', active: true, regulated: false },
  { code: 'IND36', label: { 'vi-VN': 'Thiết bị & Vật tư B2B', en: 'Equipment & Supplies', 'zh-CN': '专业设备耗材', 'ja-JP': '専門機器・資材', 'ko-KR': '전문장비·소모품' }, domain: 'commerce', active: true, regulated: false },
];

export const ROLES_36: RoleDefinition[] = [
  // Consumer (R01-R05)
  { id: 'R01', code: 'guest', group: 'consumer', name: { 'vi-VN': 'Khách vãng lai', en: 'Guest', 'zh-CN': '访客', 'ja-JP': 'ゲスト', 'ko-KR': '게스트' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['public.read'] },
  { id: 'R02', code: 'customer', group: 'consumer', name: { 'vi-VN': 'Khách hàng cá nhân', en: 'Individual Customer', 'zh-CN': '个人客户', 'ja-JP': '個人顧客', 'ko-KR': '개인 고객' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['booking.create', 'order.create', 'mylife.own'] },
  { id: 'R03', code: 'vip_member', group: 'consumer', name: { 'vi-VN': 'Thành viên VIP', en: 'VIP Member', 'zh-CN': 'VIP会员', 'ja-JP': 'VIPメンバー', 'ko-KR': 'VIP 멤버' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['booking.create', 'order.create', 'mylife.own', 'vip.perks'] },
  { id: 'R04', code: 'family_caregiver', group: 'consumer', name: { 'vi-VN': 'Người chăm sóc gia đình', en: 'Family Caregiver', 'zh-CN': '家庭照护者', 'ja-JP': 'ファミリーケア', 'ko-KR': '가족 돌보미' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['booking.delegated', 'family.manage'] },
  { id: 'R05', code: 'corporate_customer', group: 'consumer', name: { 'vi-VN': 'Khách hàng doanh nghiệp', en: 'Corporate Customer', 'zh-CN': '企业客户', 'ja-JP': '法人顧客', 'ko-KR': '기업 고객' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['booking.create', 'corporate.perks'] },
  // Professional (R06-R16)
  { id: 'R06', code: 'doctor', group: 'professional', name: { 'vi-VN': 'Bác sĩ', en: 'Doctor', 'zh-CN': '医生', 'ja-JP': '医師', 'ko-KR': '의사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own', 'clinical.gated'] },
  { id: 'R07', code: 'dentist', group: 'professional', name: { 'vi-VN': 'Bác sĩ nha khoa', en: 'Dentist', 'zh-CN': '牙医', 'ja-JP': '歯科医師', 'ko-KR': '치과의사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own', 'clinical.gated'] },
  { id: 'R08', code: 'nurse', group: 'professional', name: { 'vi-VN': 'Điều dưỡng', en: 'Nurse', 'zh-CN': '护士', 'ja-JP': '看護師', 'ko-KR': '간호사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R09', code: 'pharmacist', group: 'professional', name: { 'vi-VN': 'Dược sĩ', en: 'Pharmacist', 'zh-CN': '药剂师', 'ja-JP': '薬剤師', 'ko-KR': '약사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['pharmacy.gated'] },
  { id: 'R10', code: 'nutritionist', group: 'professional', name: { 'vi-VN': 'Chuyên gia dinh dưỡng', en: 'Nutrition Professional', 'zh-CN': '营养师', 'ja-JP': '管理栄養士', 'ko-KR': '영양 전문가' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R11', code: 'beauty_specialist', group: 'professional', name: { 'vi-VN': 'Chuyên viên làm đẹp', en: 'Beauty Specialist', 'zh-CN': '美容师', 'ja-JP': 'ビューティースペシャリスト', 'ko-KR': '뷰티 전문가' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own', 'booking.view'] },
  { id: 'R12', code: 'aesthetic_pro', group: 'professional', name: { 'vi-VN': 'Chuyên gia thẩm mỹ', en: 'Aesthetic Professional', 'zh-CN': '美学顾问', 'ja-JP': 'エステ専門家', 'ko-KR': '에스테틱 전문가' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R13', code: 'hair_stylist', group: 'professional', name: { 'vi-VN': 'Nhà tạo mẫu tóc', en: 'Hair Stylist', 'zh-CN': '发型师', 'ja-JP': 'ヘアスタイリスト', 'ko-KR': '헤어 스타일리스트' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R14', code: 'nail_makeup', group: 'professional', name: { 'vi-VN': 'Chuyên viên Nail & Makeup', en: 'Nail & Makeup Specialist', 'zh-CN': '美甲彩妆师', 'ja-JP': 'ネイル・メイク専門家', 'ko-KR': '네일·메이크업' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R15', code: 'fitness_trainer', group: 'professional', name: { 'vi-VN': 'Huấn luyện viên thể hình', en: 'Fitness Trainer', 'zh-CN': '健身教练', 'ja-JP': 'トレーナー', 'ko-KR': '트레이너' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own'] },
  { id: 'R16', code: 'wellness_pro', group: 'professional', name: { 'vi-VN': 'Chuyên gia Wellness', en: 'Wellness Professional', 'zh-CN': '康养专家', 'ja-JP': 'ウェルネス専門家', 'ko-KR': '웰니스 전문가' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['schedule.own', 'booking.view'] },
  // Business (R17-R27)
  { id: 'R17', code: 'business_owner', group: 'business', name: { 'vi-VN': 'Chủ doanh nghiệp', en: 'Business Owner', 'zh-CN': '企业主', 'ja-JP': '事業オーナー', 'ko-KR': '비즈니스 오너' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['org.manage', 'branch.manage', 'staff.manage', 'service.manage', 'booking.manage', 'crm.manage', 'promo.manage', 'report.view'] },
  { id: 'R18', code: 'executive_director', group: 'business', name: { 'vi-VN': 'Giám đốc điều hành', en: 'Executive Director', 'zh-CN': '执行董事', 'ja-JP': '経営責任者', 'ko-KR': '총괄 이사' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['org.manage', 'report.view', 'booking.manage', 'crm.manage'] },
  { id: 'R19', code: 'branch_manager', group: 'business', name: { 'vi-VN': 'Quản lý chi nhánh', en: 'Branch Manager', 'zh-CN': '分店经理', 'ja-JP': '店舗マネージャー', 'ko-KR': '지점 매니저' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['branch.manage', 'booking.manage', 'crm.manage', 'service.manage', 'report.view'] },
  { id: 'R20', code: 'receptionist', group: 'business', name: { 'vi-VN': 'Lễ tân', en: 'Receptionist', 'zh-CN': '前台接待', 'ja-JP': '受付', 'ko-KR': '리셉션' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['booking.manage', 'crm.read'] },
  { id: 'R21', code: 'cashier', group: 'business', name: { 'vi-VN': 'Thu ngân', en: 'Cashier', 'zh-CN': '收银员', 'ja-JP': '会計', 'ko-KR': '캐셔' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['sales.manage'] },
  { id: 'R22', code: 'sales_staff', group: 'business', name: { 'vi-VN': 'Nhân viên tư vấn', en: 'Sales Employee', 'zh-CN': '销售顾问', 'ja-JP': '営業担当', 'ko-KR': '세일즈' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['crm.manage', 'booking.manage'] },
  { id: 'R23', code: 'marketing_staff', group: 'business', name: { 'vi-VN': 'Nhân viên Marketing', en: 'Marketing Employee', 'zh-CN': '市场专员', 'ja-JP': 'マーケティング', 'ko-KR': '마케팅' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['promo.manage', 'report.view'] },
  { id: 'R24', code: 'accountant', group: 'business', name: { 'vi-VN': 'Kế toán', en: 'Accountant', 'zh-CN': '财务会计', 'ja-JP': '経理', 'ko-KR': '회계' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['report.view', 'finance.view'] },
  { id: 'R25', code: 'hr_staff', group: 'business', name: { 'vi-VN': 'Nhân sự', en: 'HR Employee', 'zh-CN': '人事专员', 'ja-JP': '人事', 'ko-KR': '인사' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['staff.manage'] },
  { id: 'R26', code: 'inventory_manager', group: 'business', name: { 'vi-VN': 'Quản lý kho', en: 'Inventory Manager', 'zh-CN': '库存主管', 'ja-JP': '在庫管理', 'ko-KR': '재고 관리자' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['inventory.manage'] },
  { id: 'R27', code: 'quality_manager', group: 'business', name: { 'vi-VN': 'Quản lý chất lượng', en: 'Quality Manager', 'zh-CN': '品控主管', 'ja-JP': '品質管理', 'ko-KR': '품질 관리자' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['quality.manage', 'report.view'] },
  // Partner (R28-R34)
  { id: 'R28', code: 'manufacturer', group: 'partner', name: { 'vi-VN': 'Nhà sản xuất', en: 'Manufacturer', 'zh-CN': '制造商', 'ja-JP': 'メーカー', 'ko-KR': '제조사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['supply.manage'] },
  { id: 'R29', code: 'supplier', group: 'partner', name: { 'vi-VN': 'Nhà cung cấp', en: 'Supplier', 'zh-CN': '供应商', 'ja-JP': 'サプライヤー', 'ko-KR': '공급사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['supply.manage', 'sales.manage'] },
  { id: 'R30', code: 'distributor', group: 'partner', name: { 'vi-VN': 'Nhà phân phối', en: 'Distributor', 'zh-CN': '分销商', 'ja-JP': 'ディストリビューター', 'ko-KR': '유통사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['supply.manage'] },
  { id: 'R31', code: 'affiliate', group: 'partner', name: { 'vi-VN': 'Đối tác Affiliate', en: 'Affiliate', 'zh-CN': '分销伙伴', 'ja-JP': 'アフィリエイト', 'ko-KR': '제휴 파트너' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'business'], permissions: ['referral.manage'] },
  { id: 'R32', code: 'creator', group: 'partner', name: { 'vi-VN': 'Creator / KOL / KOC', en: 'Creator / KOL / KOC', 'zh-CN': '内容创作者', 'ja-JP': 'クリエイター', 'ko-KR': '크리에이터' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['referral.manage'] },
  { id: 'R33', code: 'franchise_partner', group: 'partner', name: { 'vi-VN': 'Đối tác nhượng quyền', en: 'Franchise Partner', 'zh-CN': '特许加盟商', 'ja-JP': 'フランチャイズ', 'ko-KR': '가맹 파트너' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['branch.manage', 'report.view'] },
  { id: 'R34', code: 'training_partner', group: 'partner', name: { 'vi-VN': 'Đối tác đào tạo', en: 'Training Partner', 'zh-CN': '培训机构', 'ja-JP': '研修パートナー', 'ko-KR': '교육 파트너' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business'], permissions: ['academy.manage'] },
  // Platform (R35-R36)
  { id: 'R35', code: 'platform_admin', group: 'platform', name: { 'vi-VN': 'Quản trị nền tảng', en: 'Platform Administrator', 'zh-CN': '平台管理员', 'ja-JP': 'プラットフォーム管理者', 'ko-KR': '플랫폼 관리자' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'admin'], permissions: ['admin.overview', 'admin.verify', 'admin.masterdata', 'admin.flags', 'admin.audit'] },
  { id: 'R36', code: 'super_admin', group: 'platform', name: { 'vi-VN': 'Quản trị cấp cao', en: 'Super Administrator', 'zh-CN': '超级管理员', 'ja-JP': 'スーパー管理者', 'ko-KR': '슈퍼 관리자' }, privileged: true, requiresVerification: false, workspaceAccess: ['consumer', 'business', 'admin'], permissions: ['admin.overview', 'admin.verify', 'admin.masterdata', 'admin.flags', 'admin.audit', 'admin.system'] },
];

export const FEATURE_FLAGS_20: FeatureFlag[] = [
  { id: 'V01', name: { 'vi-VN': 'VIVORA Life 360', en: 'VIVORA Life 360', 'zh-CN': 'VIVORA Life 360', 'ja-JP': 'VIVORA Life 360', 'ko-KR': 'VIVORA Life 360' }, description: { 'vi-VN': 'Không gian chăm sóc 8 chiều cá nhân', en: '8-dimension personal care workspace', 'zh-CN': '8维个人康养空间', 'ja-JP': '8領域パーソナルケア管理', 'ko-KR': '8대 영역 개인 케어 공간' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V02', name: { 'vi-VN': 'VIVORA Passport', en: 'VIVORA Passport', 'zh-CN': 'VIVORA 护照', 'ja-JP': 'VIVORA パスポート', 'ko-KR': 'VIVORA 패스포트' }, description: { 'vi-VN': 'Hộ chiếu chăm sóc sức khỏe & làm đẹp', en: 'Unified care & preference identity', 'zh-CN': '统一护理偏好档案', 'ja-JP': '統合ケアプロフィール', 'ko-KR': '통합 케어 아이덴티티' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V03', name: { 'vi-VN': 'VIVORA Mirror', en: 'VIVORA Mirror', 'zh-CN': 'VIVORA Mirror', 'ja-JP': 'VIVORA Mirror', 'ko-KR': 'VIVORA Mirror' }, description: { 'vi-VN': 'Phân tích góc mặt & phong cách cá nhân', en: 'Personal style reflection preview', 'zh-CN': '个人风格美学预览', 'ja-JP': 'パーソナルスタイル分析', 'ko-KR': '개인 스타일 프리뷰' }, status: 'planned', enabledInDemo: false, enabledInOfficial: false, requiresComplianceGate: false },
  { id: 'V04', name: { 'vi-VN': 'VIVORA Skin Insight', en: 'VIVORA Skin Insight', 'zh-CN': 'VIVORA 肌肤洞察', 'ja-JP': 'VIVORA 肌インサイト', 'ko-KR': 'VIVORA 피부 인사이트' }, description: { 'vi-VN': 'Gợi ý chăm sóc da phi chẩn đoán', en: 'Non-diagnostic skincare guidance', 'zh-CN': '非诊断型护肤建议', 'ja-JP': '非診断スキンケア提案', 'ko-KR': '비진단 스킨케어 가이드' }, status: 'planned', enabledInDemo: false, enabledInOfficial: false, requiresComplianceGate: true },
  { id: 'V05', name: { 'vi-VN': 'VIVORA Journey', en: 'VIVORA Journey', 'zh-CN': 'VIVORA 旅程', 'ja-JP': 'VIVORA ジャーニー', 'ko-KR': 'VIVORA 저니' }, description: { 'vi-VN': 'Hành trình mục tiêu wellness cá nhân', en: 'Guided personal wellness goals', 'zh-CN': '个人康养目标路线', 'ja-JP': 'パーソナルウェルネス計画', 'ko-KR': '개인 웰니스 목표 여정' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V06', name: { 'vi-VN': 'VIVORA Match', en: 'VIVORA Match', 'zh-CN': 'VIVORA 严选匹配', 'ja-JP': 'VIVORA マッチ', 'ko-KR': 'VIVORA 매치' }, description: { 'vi-VN': 'Tìm kiếm & lọc dịch vụ minh bạch', en: 'Explainable discovery & ranking', 'zh-CN': '可解释服务筛选推荐', 'ja-JP': '透明な検索ランキング', 'ko-KR': '투명한 서비스 매칭' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V07', name: { 'vi-VN': 'VIVORA Now', en: 'VIVORA Now', 'zh-CN': 'VIVORA 即刻预约', 'ja-JP': 'VIVORA 今すぐ予約', 'ko-KR': 'VIVORA 나우' }, description: { 'vi-VN': 'Đặt lịch khung giờ trống gần nhất', en: 'Real-time available slot booking', 'zh-CN': '实时空档预约', 'ja-JP': '空き枠リアルタイム予約', 'ko-KR': '실시간 예약 슬롯' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V08', name: { 'vi-VN': 'VIVORA Family', en: 'VIVORA Family', 'zh-CN': 'VIVORA 家庭关爱', 'ja-JP': 'VIVORA ファミリー', 'ko-KR': 'VIVORA 패밀리' }, description: { 'vi-VN': 'Nhóm gia đình & phân quyền đặt lịch hộ', en: 'Family group & delegated booking', 'zh-CN': '家庭群组与代预约', 'ja-JP': '家族グループ・代理予約', 'ko-KR': '가족 그룹·대리 예약' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V09', name: { 'vi-VN': 'VIVORA Pass', en: 'VIVORA Pass', 'zh-CN': 'VIVORA Pass', 'ja-JP': 'VIVORA パス', 'ko-KR': 'VIVORA 패스' }, description: { 'vi-VN': 'Nền tảng gói hội viên định kỳ', en: 'Recurring pass foundation (demo only)', 'zh-CN': '订阅通行证基础（演示）', 'ja-JP': 'サブスクパス基盤（デモ）', 'ko-KR': '구독 패스 기반 (데모)' }, status: 'in_progress', enabledInDemo: true, enabledInOfficial: false, requiresComplianceGate: true },
  { id: 'V10', name: { 'vi-VN': 'VIVORA Trust', en: 'VIVORA Trust', 'zh-CN': 'VIVORA 信任中心', 'ja-JP': 'VIVORA トラスト', 'ko-KR': 'VIVORA 트러스트' }, description: { 'vi-VN': 'Xác minh hồ sơ doanh nghiệp & chuyên gia', en: 'Credential & organization verification', 'zh-CN': '机构与专家资质审核', 'ja-JP': '事業者・専門家認証', 'ko-KR': '기관·전문가 검증' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V11', name: { 'vi-VN': 'VIVORA Ingredient', en: 'VIVORA Ingredient', 'zh-CN': 'VIVORA 成分透明', 'ja-JP': 'VIVORA 成分ガイド', 'ko-KR': 'VIVORA 성분 가이드' }, description: { 'vi-VN': 'Minh bạch thành phần sản phẩm', en: 'Clear ingredient disclosures', 'zh-CN': '产品成分透明说明', 'ja-JP': '製品成分ディスクロージャー', 'ko-KR': '제품 성분 투명 공개' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V12', name: { 'vi-VN': 'VIVORA Budget', en: 'VIVORA Budget', 'zh-CN': 'VIVORA 预算', 'ja-JP': 'VIVORA バジェット', 'ko-KR': 'VIVORA 버짓' }, description: { 'vi-VN': 'Theo dõi chi tiêu chăm sóc cá nhân', en: 'Personal care spending overview', 'zh-CN': '个人康养支出总览', 'ja-JP': 'ケア支出サマリー', 'ko-KR': '개인 케어 지출 요약' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V13', name: { 'vi-VN': 'VIVORA Routine', en: 'VIVORA Routine', 'zh-CN': 'VIVORA 习惯', 'ja-JP': 'VIVORA ルーティン', 'ko-KR': 'VIVORA 루틴' }, description: { 'vi-VN': 'Theo dõi thói quen chăm sóc hằng ngày', en: 'Daily personal care routine tracker', 'zh-CN': '日常护理习惯追踪', 'ja-JP': '毎日のケア習慣記録', 'ko-KR': '일일 케어 루틴 트래커' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V14', name: { 'vi-VN': 'VIVORA Concierge', en: 'VIVORA Concierge', 'zh-CN': 'VIVORA 礼宾', 'ja-JP': 'VIVORA コンシェルジュ', 'ko-KR': 'VIVORA 컨시어지' }, description: { 'vi-VN': 'Trợ lý khám phá dịch vụ an toàn', en: 'Safe discovery & guided assistant', 'zh-CN': '安全导览与智能礼宾', 'ja-JP': '安全案内コンシェルジュ', 'ko-KR': '안전한 서비스 안내' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V15', name: { 'vi-VN': 'VIVORA Gift', en: 'VIVORA Gift', 'zh-CN': 'VIVORA 礼遇卡', 'ja-JP': 'VIVORA ギフト', 'ko-KR': 'VIVORA 기프트' }, description: { 'vi-VN': 'Phiếu quà tặng điện tử', en: 'Digital gift cards foundation', 'zh-CN': '电子礼品卡基础', 'ja-JP': 'デジタルギフト基盤', 'ko-KR': '디지털 기프트카드 기반' }, status: 'planned', enabledInDemo: false, enabledInOfficial: false, requiresComplianceGate: false },
  { id: 'V16', name: { 'vi-VN': 'VIVORA Rewards', en: 'VIVORA Rewards', 'zh-CN': 'VIVORA 积分奖励', 'ja-JP': 'VIVORA リワード', 'ko-KR': 'VIVORA 리워드' }, description: { 'vi-VN': 'Sổ cái điểm thưởng VP bất biến', en: 'Append-only VIVORA Points ledger', 'zh-CN': '不可篡改积分账本', 'ja-JP': '追記専用ポイント台帳', 'ko-KR': '변경불가 포인트 원장' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V17', name: { 'vi-VN': 'VIVORA Expert', en: 'VIVORA Expert', 'zh-CN': 'VIVORA 专家', 'ja-JP': 'VIVORA エキスパート', 'ko-KR': 'VIVORA 전문가' }, description: { 'vi-VN': 'Hồ sơ chuyên gia đã xác minh', en: 'Verified professional directory', 'zh-CN': '认证专家名录', 'ja-JP': '認証専門家ディレクトリ', 'ko-KR': '검증된 전문가 디렉토리' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V18', name: { 'vi-VN': 'VIVORA Revenue', en: 'VIVORA Revenue', 'zh-CN': 'VIVORA 营收', 'ja-JP': 'VIVORA レベニュー', 'ko-KR': 'VIVORA 매출' }, description: { 'vi-VN': 'Báo cáo doanh thu & hiệu suất vận hành', en: 'Business OS revenue & KPI analytics', 'zh-CN': '经营营收与KPI分析', 'ja-JP': '売上・KPIレポート', 'ko-KR': '비즈니스 OS 매출 및 KPI 분석' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V19', name: { 'vi-VN': 'VIVORA Reception', en: 'VIVORA Reception', 'zh-CN': 'VIVORA 前台', 'ja-JP': 'VIVORA 受付', 'ko-KR': 'VIVORA 리셉션' }, description: { 'vi-VN': 'Quản lý lịch hẹn & check-in', en: 'Appointment calendar & check-in desk', 'zh-CN': '预约日历与签到前台', 'ja-JP': '予約カレンダー・受付管理', 'ko-KR': '예약 캘린더 및 체크인 데스크' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'V20', name: { 'vi-VN': 'VIVORA Insight', en: 'VIVORA Insight', 'zh-CN': 'VIVORA 洞察', 'ja-JP': 'VIVORA インサイト', 'ko-KR': 'VIVORA 인사이트' }, description: { 'vi-VN': 'Tạp chí kiến thức sức khỏe & làm đẹp', en: 'Editorial wellness journal', 'zh-CN': '健康与美容知识专栏', 'ja-JP': 'ウェルネスジャーナル', 'ko-KR': '웰니스 에디토리얼 저널' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
];

export const PROMOTION_TEMPLATES_40 = [
  'P01 Welcome Offer', 'P02 First Booking', 'P03 First Order', 'P04 Birthday Gift', 'P05 Anniversary',
  'P06 Flash Sale', 'P07 Happy Hour', 'P08 Last Minute', 'P09 Early Bird', 'P10 Weekend Special',
  'P11 Seasonal Offer', 'P12 Mega Day', 'P13 Brand Day', 'P14 Member Day', 'P15 Buy More Save More',
  'P16 Buy X Get Y', 'P17 Bundle Deal', 'P18 Service Package', 'P19 Cross-category Combo', 'P20 Family Package',
  'P21 Couple Package', 'P22 Group Booking', 'P23 Corporate Benefits', 'P24 Student Benefits', 'P25 Senior Benefits',
  'P26 Cashback Reward', 'P27 Double Points', 'P28 Triple Points', 'P29 Referral Reward', 'P30 Affiliate Offer',
  'P31 Creator Code', 'P32 Gift Voucher', 'P33 Free Shipping', 'P34 Free Sample', 'P35 Loyalty Redemption',
  'P36 Win-back Offer', 'P37 Renewal Offer', 'P38 Partner Privilege', 'P39 Local Discovery', 'P40 Community Reward',
];

export const MASTER_DATA_DOMAINS_30 = [
  'MD01 Countries & Locations', 'MD02 Industries & Categories', 'MD03 Organizations & Branches',
  'MD04 Professionals & Credentials', 'MD05 Customers & Accounts', 'MD06 Services & Pricing',
  'MD07 Treatment Packages', 'MD08 Products & SKUs', 'MD09 Product Ingredients',
  'MD10 Brands & Manufacturers', 'MD11 Suppliers', 'MD12 Equipment & Consumables',
  'MD13 Membership & Vouchers', 'MD14 Appointments & Schedules', 'MD15 Payment Methods',
  'MD16 Personal Care Programs', 'MD17 Articles & Knowledge', 'MD18 Courses & Competencies',
  'MD19 Partners & Commissions', 'MD20 Roles & Permissions', 'MD21 Policies & Consent',
  'MD22 Quality Standards', 'MD23 KPIs & Trust Indicators', 'MD24 Languages & Translations',
  'MD25 Promotion Types', 'MD26 Loyalty Point Rules', 'MD27 Membership Tiers',
  'MD28 Subscription Plans', 'MD29 Campaign Calendar', 'MD30 Community Event Types',
];

export const ECOSYSTEM_ADAPTERS_11 = [
  { id: 'nexo_erp', name: 'NEXO ERP', scope: 'ERP & Finance', status: 'adapter_ready' },
  { id: 'nexo_one', name: 'NEXO One', scope: 'Operations Suite', status: 'adapter_ready' },
  { id: 'bizbox', name: 'BIZBOX', scope: 'SMB Commerce', status: 'adapter_ready' },
  { id: 'vietsource', name: 'VietSource', scope: 'Supplier Sourcing', status: 'adapter_ready' },
  { id: 'socivi', name: 'SOCIVI', scope: 'Social Marketing', status: 'adapter_ready' },
  { id: 'viecai', name: 'ViecAI', scope: 'Recruitment', status: 'adapter_ready' },
  { id: 'hoc_hanh', name: 'Học Hành', scope: 'Professional Academy', status: 'adapter_ready' },
  { id: 'ntrip', name: 'NTrip', scope: 'Wellness Tourism', status: 'adapter_ready' },
  { id: 'vinaoffice', name: 'VinaOffice', scope: 'Corporate Productivity', status: 'adapter_ready' },
  { id: 'vista24', name: 'Vista24', scope: 'Educational Media', status: 'adapter_ready' },
  { id: 'roar_coffee', name: 'ROAR Coffee', scope: 'Lifestyle Commerce', status: 'adapter_ready' },
];

// =========================================================================
// EXTENSION 37 — UNIFIED EDUCATION, TRAINING, CERTIFICATION & CAREER ECOSYSTEM
// =========================================================================

export const EDUCATION_ROLES_16: RoleDefinition[] = [
  { id: 'E01', code: 'student', group: 'education', name: { 'vi-VN': 'Học viên', en: 'Student', 'zh-CN': '学员', 'ja-JP': '受講生', 'ko-KR': '수강생' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer'], permissions: ['academy.enroll', 'lms.learn', 'passport.own', 'careers.apply'] },
  { id: 'E02', code: 'instructor', group: 'education', name: { 'vi-VN': 'Giảng viên', en: 'Instructor', 'zh-CN': '讲师', 'ja-JP': '講師', 'ko-KR': '강사' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['lms.teach', 'attendance.mark', 'assessment.grade'] },
  { id: 'E03', code: 'teaching_assistant', group: 'education', name: { 'vi-VN': 'Trợ giảng', en: 'Teaching Assistant', 'zh-CN': '助教', 'ja-JP': 'ティーチングアシスタント', 'ko-KR': '조교' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'training'], permissions: ['attendance.mark', 'lms.assist'] },
  { id: 'E04', code: 'mentor', group: 'education', name: { 'vi-VN': 'Cố vấn chuyên môn', en: 'Mentor', 'zh-CN': '导师', 'ja-JP': 'メンター', 'ko-KR': '멘토' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['lms.assist', 'career.mentor'] },
  { id: 'E05', code: 'training_center_owner', group: 'education', name: { 'vi-VN': 'Chủ trung tâm đào tạo', en: 'Training Center Owner', 'zh-CN': '培训中心负责人', 'ja-JP': '研修センターオーナー', 'ko-KR': '교육센터 대표' }, privileged: true, requiresVerification: true, workspaceAccess: ['consumer', 'business', 'training'], permissions: ['academy.manage', 'course.manage', 'attendance.mark', 'assessment.grade', 'credential.issue', 'training.finance', 'careers.post'] },
  { id: 'E06', code: 'education_director', group: 'education', name: { 'vi-VN': 'Giám đốc đào tạo', en: 'Education Director', 'zh-CN': '教学总监', 'ja-JP': '教育ディレクター', 'ko-KR': '교육 디렉터' }, privileged: true, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['academy.manage', 'course.manage', 'credential.issue', 'training.finance'] },
  { id: 'E07', code: 'academic_admin', group: 'education', name: { 'vi-VN': 'Quản trị học vụ', en: 'Academic Administrator', 'zh-CN': '教务管理员', 'ja-JP': '教務管理者', 'ko-KR': '학사 관리자' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'training'], permissions: ['course.manage', 'attendance.mark'] },
  { id: 'E08', code: 'admissions_officer', group: 'education', name: { 'vi-VN': 'Chuyên viên tuyển sinh', en: 'Admissions Officer', 'zh-CN': '招生专员', 'ja-JP': '入学担当', 'ko-KR': '입학 담당자' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'training'], permissions: ['admissions.manage'] },
  { id: 'E09', code: 'class_manager', group: 'education', name: { 'vi-VN': 'Quản lý lớp học', en: 'Class Manager', 'zh-CN': '班主任', 'ja-JP': 'クラスマネージャー', 'ko-KR': '학급 매니저' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'training'], permissions: ['attendance.mark'] },
  { id: 'E10', code: 'examiner', group: 'education', name: { 'vi-VN': 'Giám khảo thực hành', en: 'Examiner', 'zh-CN': '考评官', 'ja-JP': '試験官', 'ko-KR': '평가관' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['assessment.grade'] },
  { id: 'E11', code: 'exam_admin', group: 'education', name: { 'vi-VN': 'Quản trị khảo thí', en: 'Examination Administrator', 'zh-CN': '考试管理员', 'ja-JP': '試験管理者', 'ko-KR': '시험 관리자' }, privileged: true, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['assessment.grade', 'course.manage'] },
  { id: 'E12', code: 'credential_admin', group: 'education', name: { 'vi-VN': 'Quản trị chứng chỉ', en: 'Credential Administrator', 'zh-CN': '证书管理员', 'ja-JP': '資格証明書管理者', 'ko-KR': '자격증 관리자' }, privileged: true, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['credential.issue', 'credential.revoke'] },
  { id: 'E13', code: 'internship_coordinator', group: 'education', name: { 'vi-VN': 'Điều phối thực tập', en: 'Internship Coordinator', 'zh-CN': '实习协调员', 'ja-JP': 'インターン調整担当', 'ko-KR': '실습 코디네이터' }, privileged: false, requiresVerification: false, workspaceAccess: ['consumer', 'training'], permissions: ['careers.post'] },
  { id: 'E14', code: 'employer', group: 'education', name: { 'vi-VN': 'Nhà tuyển dụng', en: 'Employer', 'zh-CN': '雇主单位', 'ja-JP': '採用企業', 'ko-KR': '채용 기업' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'business', 'training'], permissions: ['careers.post'] },
  { id: 'E15', code: 'education_partner', group: 'education', name: { 'vi-VN': 'Đối tác giáo dục', en: 'Education Partner', 'zh-CN': '教育合作方', 'ja-JP': '教育パートナー', 'ko-KR': '교육 파트너' }, privileged: false, requiresVerification: true, workspaceAccess: ['consumer', 'training'], permissions: ['academy.manage'] },
  { id: 'E16', code: 'quality_auditor', group: 'education', name: { 'vi-VN': 'Kiểm định chất lượng', en: 'Quality Auditor', 'zh-CN': '质量审核员', 'ja-JP': '品質監査人', 'ko-KR': '품질 감사원' }, privileged: true, requiresVerification: true, workspaceAccess: ['consumer', 'admin', 'training'], permissions: ['quality.audit', 'admin.overview'] },
];

export const ALL_ROLES_REGISTRY: RoleDefinition[] = [...ROLES_36, ...EDUCATION_ROLES_16];

export const EDUCATION_ACADEMIES_8 = [
  { id: 'beauty', name: { 'vi-VN': 'Học viện Làm đẹp', en: 'Beauty Academy', 'zh-CN': '美业学院', 'ja-JP': 'ビューティーアカデミー', 'ko-KR': '뷰티 아카데미' } },
  { id: 'wellness', name: { 'vi-VN': 'Học viện Wellness', en: 'Wellness Academy', 'zh-CN': '康养学院', 'ja-JP': 'ウェルネスアカデミー', 'ko-KR': '웰니스 아카데미' } },
  { id: 'fitness', name: { 'vi-VN': 'Học viện Thể hình', en: 'Fitness Academy', 'zh-CN': '健身学院', 'ja-JP': 'フィットネスアカデミー', 'ko-KR': '피트니스 아카데미' } },
  { id: 'nutrition', name: { 'vi-VN': 'Học viện Dinh dưỡng', en: 'Nutrition Academy', 'zh-CN': '营养学院', 'ja-JP': '栄養アカデミー', 'ko-KR': '영양 아카데미' } },
  { id: 'business', name: { 'vi-VN': 'Học viện Kinh doanh', en: 'Business Academy', 'zh-CN': '商业管理学院', 'ja-JP': 'ビジネスアカデミー', 'ko-KR': '비즈니스 아카데미' } },
  { id: 'digital', name: { 'vi-VN': 'Học viện Số', en: 'Digital Academy', 'zh-CN': '数字学院', 'ja-JP': 'デジタルアカデミー', 'ko-KR': '디지털 아카데미' } },
  { id: 'leadership', name: { 'vi-VN': 'Học viện Lãnh đạo', en: 'Leadership Academy', 'zh-CN': '领导力学院', 'ja-JP': 'リーダーシップアカデミー', 'ko-KR': '리더십 아카데미' } },
  { id: 'professional', name: { 'vi-VN': 'Học viện Chuyên môn', en: 'Professional Academy', 'zh-CN': '专业技能学院', 'ja-JP': 'プロフェッショナルアカデミー', 'ko-KR': '프로페셔널 아카데미' } },
] as const;

export const CREDENTIAL_TYPES_5 = [
  { id: 'course_completion', regulated: false, label: { 'vi-VN': 'Chứng nhận hoàn thành khóa học', en: 'Course Completion Certificate', 'zh-CN': '结业证明', 'ja-JP': '修了証', 'ko-KR': '수료증' } },
  { id: 'internal_competency', regulated: false, label: { 'vi-VN': 'Chứng chỉ năng lực nội bộ', en: 'Internal Competency Certificate', 'zh-CN': '内部能力认证', 'ja-JP': '内部コンピテンシー認定', 'ko-KR': '내부 역량 인증서' } },
  { id: 'corporate_training', regulated: false, label: { 'vi-VN': 'Chứng nhận đào tạo doanh nghiệp', en: 'Corporate Training Certificate', 'zh-CN': '企业内训证书', 'ja-JP': '企業研修認定証', 'ko-KR': '기업 교육 수료증' } },
  { id: 'authorized_vocational', regulated: false, label: { 'vi-VN': 'Chứng chỉ nghề được ủy quyền', en: 'Authorized Vocational Qualification', 'zh-CN': '授权职业技能证书', 'ja-JP': '認可職業資格', 'ko-KR': '공인 직업 자격' } },
  { id: 'regulated_professional', regulated: true, label: { 'vi-VN': 'Chứng chỉ hành nghề có điều kiện', en: 'Regulated Professional Credential', 'zh-CN': '受监管执业资格', 'ja-JP': '法規制専門資格', 'ko-KR': '규제 전문 면허 자격' } },
] as const;

export const QUALIFICATION_LEVELS = ['L1 Foundation', 'L2 Practitioner', 'L3 Senior Specialist', 'L4 Lead Instructor', 'L5 Master / Director'] as const;

export const EDUCATION_PROMO_TEMPLATES = [
  'ED01 Scholarship',
  'ED02 Early Enrollment',
  'ED03 Course Bundle',
  'ED04 Alumni Discount',
  'ED05 Group Enrollment',
  'ED06 Referral Reward',
  'ED07 Tuition Loyalty Points',
  'ED08 Verified Completion Reward',
  'ED09 Corporate Sponsorship',
  'ED10 Pass Tuition Benefit',
] as const;

export const EXAMINATION_TYPES = ['quiz_mcq', 'written_assignment', 'practical_rubric', 'oral_defense', 'portfolio_review'] as const;

export const INTERNSHIP_CATEGORIES = ['spa_therapy', 'skincare_advisor', 'pilates_coach', 'clinic_ops_non_clinical', 'academy_ta', 'wellness_marketing'] as const;

export const EDUCATION_FEATURE_FLAGS: FeatureFlag[] = [
  { id: 'E-FLAG-01', name: { 'vi-VN': 'VIVORA Academy & Marketplace', en: 'VIVORA Academy & Marketplace', 'zh-CN': 'VIVORA 学院与市场', 'ja-JP': 'VIVORA アカデミー', 'ko-KR': 'VIVORA 아카데미' }, description: { 'vi-VN': 'Danh mục 8 học viện & 3 mô hình đào tạo', en: '8 academies across 3 education models', 'zh-CN': '3种模式与8大学院', 'ja-JP': '3モデル・8アカデミー', 'ko-KR': '3개 모델 및 8개 아카데미' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'E-FLAG-02', name: { 'vi-VN': 'Credential & QR Verification', en: 'Credential & QR Verification', 'zh-CN': '证书与二维码核验', 'ja-JP': '資格証明書・QR検証', 'ko-KR': '자격증 및 QR 검증' }, description: { 'vi-VN': 'Xác thực chứng chỉ công khai bảo mật riêng tư', en: 'Privacy-preserving public QR credential verification', 'zh-CN': '隐私保护公开二维码验真', 'ja-JP': 'プライバシー保護QR検証', 'ko-KR': '개인정보 보호 공개 QR 검증' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'E-FLAG-03', name: { 'vi-VN': 'VIVORA Skill Passport', en: 'VIVORA Skill Passport', 'zh-CN': 'VIVORA 技能护照', 'ja-JP': 'VIVORA スキルパスポート', 'ko-KR': 'VIVORA 스킬 패스포트' }, description: { 'vi-VN': 'Hồ sơ năng lực cá nhân kiểm soát quyền xem', en: 'User-controlled competency profile for employers', 'zh-CN': '用户可控雇主授权能力档案', 'ja-JP': '閲覧制御付きスキル証明', 'ko-KR': '사용자 제어 역량 프로필' }, status: 'implemented', enabledInDemo: true, enabledInOfficial: true, requiresComplianceGate: false },
  { id: 'E-FLAG-04', name: { 'vi-VN': 'Regulated Clinical Education', en: 'Regulated Clinical Education', 'zh-CN': '受监管医疗培训', 'ja-JP': '規制対象医療教育', 'ko-KR': '규제 대상 의료 교육' }, description: { 'vi-VN': 'Đào tạo y khoa / thẩm mỹ xâm lấn (khóa tuân thủ)', en: 'Medical / invasive training locked pending authorization', 'zh-CN': '执业培训需监管审批後开放', 'ja-JP': '認可完了まで停止中', 'ko-KR': '규제 승인 전까지 잠금' }, status: 'blocked', enabledInDemo: false, enabledInOfficial: false, requiresComplianceGate: true },
  { id: 'E-FLAG-05', name: { 'vi-VN': 'ViecAI Career Sync', en: 'ViecAI Career Sync', 'zh-CN': 'ViecAI 招聘对接', 'ja-JP': 'ViecAI 採用連携', 'ko-KR': 'ViecAI 채용 연동' }, description: { 'vi-VN': 'Cổng kết nối tuyển dụng ngoài (sandbox adapter)', en: 'External recruitment adapter (sandbox ready)', 'zh-CN': '外部招聘适配器（沙箱就绪）', 'ja-JP': '外部採用連携アダプタ', 'ko-KR': '외부 채용 어댑터 (샌드박스)' }, status: 'in_progress', enabledInDemo: true, enabledInOfficial: false, requiresComplianceGate: false },
];

