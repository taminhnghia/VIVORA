import type { ConsumerView } from '../context/AppContext.tsx';
import type { Locale, WorkspaceType } from './types.ts';

export interface NavItemDef {
  id: string;
  labelKey: string;
  icon:
    | 'home'
    | 'compass'
    | 'calendar'
    | 'heart'
    | 'user'
    | 'bag'
    | 'graduation'
    | 'briefcase'
    | 'barChart'
    | 'users'
    | 'sparkles'
    | 'tag'
    | 'settings'
    | 'shield'
    | 'database'
    | 'fileText'
    | 'award'
    | 'checkSquare'
    | 'layers'
    | 'activity'
    | 'flag'
    | 'bookOpen';
  workspace: WorkspaceType;
  consumerView?: ConsumerView;
  tab?: string;
}

export interface NavGroupDef {
  id: string;
  label: Record<Locale, string>;
  items: NavItemDef[];
}

export interface ModuleDirectoryEntry {
  id: string;
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  workspace: WorkspaceType;
  consumerView?: ConsumerView;
  tab?: string;
  keywords: string[];
  requiredWorkspaceAccess?: WorkspaceType;
}

/**
 * Primary Desktop Consumer Navigation (5 links — strict compact top bar rule).
 */
export const CONSUMER_NAV_5: { id: ConsumerView; labelKey: 'explore' | 'shop' | 'academy' | 'myLife' | 'bookings' }[] = [
  { id: 'explore', labelKey: 'explore' },
  { id: 'shop', labelKey: 'shop' },
  { id: 'academy', labelKey: 'academy' },
  { id: 'myLife', labelKey: 'myLife' },
  { id: 'bookings', labelKey: 'bookings' },
];

/**
 * SMP 03 Mobile Bottom Navigation Order: Home, Explore, Bookings, My Life, Account.
 */
export const MOBILE_NAV_5: { id: ConsumerView; labelKey: 'home' | 'explore' | 'bookings' | 'myLife' | 'account'; icon: 'home' | 'compass' | 'calendar' | 'heart' | 'user' }[] = [
  { id: 'home', labelKey: 'home', icon: 'home' },
  { id: 'explore', labelKey: 'explore', icon: 'compass' },
  { id: 'bookings', labelKey: 'bookings', icon: 'calendar' },
  { id: 'myLife', labelKey: 'myLife', icon: 'heart' },
  { id: 'account', labelKey: 'account', icon: 'user' },
];

/**
 * Business OS — 5 SMP 03 Groups: Overview, Operations, Customers, Business, Administration.
 */
export const BUSINESS_NAV_5: NavGroupDef[] = [
  {
    id: 'overview',
    label: { 'vi-VN': 'Tổng quan', en: 'Overview', 'zh-CN': '总览', 'ja-JP': '概要', 'ko-KR': '개요' },
    items: [
      { id: 'overview', labelKey: 'overview', icon: 'barChart', workspace: 'business', tab: 'overview' },
      { id: 'reports', labelKey: 'reports', icon: 'activity', workspace: 'business', tab: 'reports' },
    ],
  },
  {
    id: 'operations',
    label: { 'vi-VN': 'Vận hành', en: 'Operations', 'zh-CN': '运营', 'ja-JP': 'オペレーション', 'ko-KR': '운영' },
    items: [
      { id: 'calendar', labelKey: 'calendar', icon: 'calendar', workspace: 'business', tab: 'calendar' },
      { id: 'services', labelKey: 'services', icon: 'sparkles', workspace: 'business', tab: 'services' },
    ],
  },
  {
    id: 'customers',
    label: { 'vi-VN': 'Khách hàng', en: 'Customers', 'zh-CN': '客户', 'ja-JP': '顧客', 'ko-KR': '고객' },
    items: [
      { id: 'customers', labelKey: 'customers', icon: 'users', workspace: 'business', tab: 'customers' },
    ],
  },
  {
    id: 'business',
    label: { 'vi-VN': 'Kinh doanh', en: 'Business', 'zh-CN': '商业', 'ja-JP': 'ビジネス', 'ko-KR': '비즈니스' },
    items: [
      { id: 'sales', labelKey: 'sales', icon: 'bag', workspace: 'business', tab: 'sales' },
      { id: 'marketing', labelKey: 'marketing', icon: 'tag', workspace: 'business', tab: 'marketing' },
    ],
  },
  {
    id: 'administration',
    label: { 'vi-VN': 'Quản trị', en: 'Administration', 'zh-CN': '管理', 'ja-JP': '管理', 'ko-KR': '관리' },
    items: [
      { id: 'settings', labelKey: 'settings', icon: 'settings', workspace: 'business', tab: 'settings' },
    ],
  },
];

/**
 * Training OS — 5 SMP 03 Groups: Overview, Admissions, Training, Academic Operations, Administration.
 */
export const TRAINING_NAV_5: NavGroupDef[] = [
  {
    id: 'overview',
    label: { 'vi-VN': 'Tổng quan', en: 'Overview', 'zh-CN': '总览', 'ja-JP': '概要', 'ko-KR': '개요' },
    items: [
      { id: 'overview', labelKey: 'overview', icon: 'barChart', workspace: 'training', tab: 'overview' },
    ],
  },
  {
    id: 'admissions',
    label: { 'vi-VN': 'Tuyển sinh & Học viên', en: 'Admissions', 'zh-CN': '招生', 'ja-JP': '募集・入学', 'ko-KR': '모집·입학' },
    items: [
      { id: 'courses', labelKey: 'courses', icon: 'bookOpen', workspace: 'training', tab: 'courses' },
    ],
  },
  {
    id: 'training',
    label: { 'vi-VN': 'Đào tạo', en: 'Training', 'zh-CN': '教学', 'ja-JP': '研修', 'ko-KR': '교육' },
    items: [
      { id: 'attendance', labelKey: 'attendance', icon: 'checkSquare', workspace: 'training', tab: 'attendance' },
      { id: 'assessments', labelKey: 'assessments', icon: 'activity', workspace: 'training', tab: 'assessments' },
    ],
  },
  {
    id: 'academic',
    label: { 'vi-VN': 'Học vụ & Nghề nghiệp', en: 'Academic Operations', 'zh-CN': '教务与就业', 'ja-JP': '教務・キャリア', 'ko-KR': '학사·커리어' },
    items: [
      { id: 'credentials', labelKey: 'credentials', icon: 'award', workspace: 'training', tab: 'credentials' },
      { id: 'careers', labelKey: 'careers', icon: 'briefcase', workspace: 'training', tab: 'careers' },
    ],
  },
  {
    id: 'administration',
    label: { 'vi-VN': 'Quản trị', en: 'Administration', 'zh-CN': '财务管理', 'ja-JP': '管理', 'ko-KR': '관리' },
    items: [
      { id: 'finance', labelKey: 'finance', icon: 'tag', workspace: 'training', tab: 'finance' },
    ],
  },
];

/**
 * Admin Center — 7 SMP 03 Groups: Overview, Ecosystem, Verification, Master Data, Transactions, Content, System.
 */
export const ADMIN_NAV_7: NavGroupDef[] = [
  {
    id: 'overview',
    label: { 'vi-VN': 'Tổng quan', en: 'Overview', 'zh-CN': '总览', 'ja-JP': '概要', 'ko-KR': '개요' },
    items: [{ id: 'overview', labelKey: 'overview', icon: 'barChart', workspace: 'admin', tab: 'overview' }],
  },
  {
    id: 'ecosystem',
    label: { 'vi-VN': 'Hệ sinh thái', en: 'Ecosystem', 'zh-CN': '生态', 'ja-JP': 'エコシステム', 'ko-KR': '생태계' },
    items: [{ id: 'flags', labelKey: 'flags', icon: 'flag', workspace: 'admin', tab: 'flags' }],
  },
  {
    id: 'verification',
    label: { 'vi-VN': 'Xác minh', en: 'Verification', 'zh-CN': '审核核验', 'ja-JP': '審査・認証', 'ko-KR': '검증' },
    items: [{ id: 'verification', labelKey: 'verification', icon: 'shield', workspace: 'admin', tab: 'verification' }],
  },
  {
    id: 'masterData',
    label: { 'vi-VN': 'Dữ liệu chuẩn', en: 'Master Data', 'zh-CN': '主数据', 'ja-JP': 'マスタ', 'ko-KR': '마스터 데이터' },
    items: [{ id: 'masterData', labelKey: 'masterData', icon: 'database', workspace: 'admin', tab: 'masterData' }],
  },
  {
    id: 'transactions',
    label: { 'vi-VN': 'Giao dịch & Kiểm toán', en: 'Transactions', 'zh-CN': '审计交易', 'ja-JP': '監査・取引', 'ko-KR': '감사·거래' },
    items: [{ id: 'audit', labelKey: 'audit', icon: 'fileText', workspace: 'admin', tab: 'audit' }],
  },
  {
    id: 'content',
    label: { 'vi-VN': 'Nội dung & Chuẩn', en: 'Content', 'zh-CN': '内容规范', 'ja-JP': 'コンテンツ', 'ko-KR': '콘텐츠' },
    items: [{ id: 'masterData-content', labelKey: 'masterData', icon: 'layers', workspace: 'admin', tab: 'masterData' }],
  },
  {
    id: 'system',
    label: { 'vi-VN': 'Hệ thống', en: 'System', 'zh-CN': '系统', 'ja-JP': 'システム', 'ko-KR': '시스템' },
    items: [{ id: 'environment', labelKey: 'environment', icon: 'settings', workspace: 'admin', tab: 'environment' }],
  },
];

/**
 * Unified Searchable Module Directory for Cmd/Ctrl+K Command Palette and Universal Search.
 */
export const MODULE_DIRECTORY: ModuleDirectoryEntry[] = [
  {
    id: 'mod-home',
    label: { 'vi-VN': 'Trang chủ VIVORA', en: 'VIVORA Home', 'zh-CN': 'VIVORA 首页', 'ja-JP': 'VIVORA ホーム', 'ko-KR': 'VIVORA 홈' },
    description: { 'vi-VN': 'Khám phá hệ sinh thái làm đẹp, wellness, đào tạo và mua sắm.', en: 'Unified health, beauty, wellness, education, and shopping home.', 'zh-CN': '统一健康、美容、康养、培训与商城首页。', 'ja-JP': '健康・美容・教育・ショップ統合ホーム。', 'ko-KR': '통합 헬스·뷰티·웰니스·교육·쇼핑 홈.' },
    workspace: 'consumer',
    consumerView: 'home',
    keywords: ['home', 'trang chu', 'discover', 'vivora'],
  },
  {
    id: 'mod-explore',
    label: { 'vi-VN': 'Khám phá dịch vụ', en: 'Explore Services', 'zh-CN': '探索服务', 'ja-JP': 'サービスを探す', 'ko-KR': '서비스 탐색' },
    description: { 'vi-VN': 'Lọc 8 nhóm danh mục, xem cơ sở đã xác minh và đặt lịch.', en: 'Filter 8 main categories, view verified venues, and book.', 'zh-CN': '筛选8大主类、查看认证门店并预约。', 'ja-JP': '8カテゴリで絞り込み、認証店舗を予約。', 'ko-KR': '8대 카테고리 필터, 인증 매장 예약.' },
    workspace: 'consumer',
    consumerView: 'explore',
    keywords: ['explore', 'kham pha', 'services', 'dich vu', 'spa', 'massage', 'pilates', 'yoga'],
  },
  {
    id: 'mod-shop',
    label: { 'vi-VN': 'Cửa hàng chính hãng', en: 'Authentic Shop', 'zh-CN': '精选商城', 'ja-JP': 'ショップ', 'ko-KR': '쇼핑' },
    description: { 'vi-VN': 'Mỹ phẩm chính hãng, dưỡng da botanical và vật tư chuyên nghiệp.', en: 'Authentic cosmetics, botanical skincare, and salon supplies.', 'zh-CN': '正品美妆护肤与B2B耗材。', 'ja-JP': '正規コスメ・スキンケア・専門資材。', 'ko-KR': '정품 화장품 및 전문 소모품.' },
    workspace: 'consumer',
    consumerView: 'shop',
    keywords: ['shop', 'mua sam', 'store', 'cart', 'serum', 'cream', 'cosmetics'],
  },
  {
    id: 'mod-academy',
    label: { 'vi-VN': 'Học viện VIVORA', en: 'VIVORA Academy', 'zh-CN': 'VIVORA 学院', 'ja-JP': 'VIVORA アカデミー', 'ko-KR': 'VIVORA 아카데미' },
    description: { 'vi-VN': '8 học viện, khóa học LMS, học bổng và xác minh chứng chỉ QR.', en: '8 academies, LMS courses, scholarships, and QR credential check.', 'zh-CN': '8大学院、LMS课程、奖学金与QR核验。', 'ja-JP': '8アカデミー、LMS講座、奨学金、QR資格検証。', 'ko-KR': '8개 아카데미, LMS 강의, 장학금, QR 검증.' },
    workspace: 'consumer',
    consumerView: 'academy',
    keywords: ['academy', 'hoc vien', 'dao tao', 'education', 'courses', 'qr', 'certificate', 'lms'],
  },
  {
    id: 'mod-careers',
    label: { 'vi-VN': 'Nghề nghiệp & Tuyển dụng', en: 'Careers & Jobs', 'zh-CN': '职业与招聘', 'ja-JP': 'キャリア・求人', 'ko-KR': '커리어·채용' },
    description: { 'vi-VN': 'Lộ trình nghề nghiệp và việc làm ngành làm đẹp, wellness.', en: 'Career pathways and open roles across beauty & wellness.', 'zh-CN': '美容康养职业路径与招聘职位。', 'ja-JP': '美容・ウェルネスのキャリアパスと求人。', 'ko-KR': '뷰티·웰니스 커리어 경로 및 채용 공고.' },
    workspace: 'consumer',
    consumerView: 'careers',
    keywords: ['careers', 'nghe nghiep', 'jobs', 'viec lam', 'tuyen dung', 'skill passport'],
  },
  {
    id: 'mod-mylife',
    label: { 'vi-VN': 'My Life 360', en: 'My Life 360', 'zh-CN': 'My Life 360', 'ja-JP': 'My Life 360', 'ko-KR': 'My Life 360' },
    description: { 'vi-VN': 'Thói quen chăm sóc, gia đình, điểm thưởng, Skill Passport và quyền riêng tư.', en: 'Routines, family, rewards, Skill Passport, and privacy controls.', 'zh-CN': '护理习惯、家庭成员、积分、技能护照与隐私管理。', 'ja-JP': '習慣、家族、ポイント、スキルパスポート、プライバシー。', 'ko-KR': '루틴, 가족, 포인트, 스킬 패스포트, 개인정보.' },
    workspace: 'consumer',
    consumerView: 'myLife',
    keywords: ['my life', 'routines', 'family', 'rewards', 'loyalty', 'passport', 'privacy', 'saved'],
  },
  {
    id: 'mod-bookings',
    label: { 'vi-VN': 'Lịch hẹn của tôi', en: 'My Bookings', 'zh-CN': '我的预约', 'ja-JP': '予約一覧', 'ko-KR': '내 예약' },
    description: { 'vi-VN': 'Quản lý lịch hẹn, đổi lịch và xem đơn hàng.', en: 'Manage appointments, reschedules, and order history.', 'zh-CN': '管理预约、改期与历史订单。', 'ja-JP': '予約管理、日程変更、注文履歴。', 'ko-KR': '예약 관리, 일정 변경, 주문 내역.' },
    workspace: 'consumer',
    consumerView: 'bookings',
    keywords: ['bookings', 'lich hen', 'appointments', 'orders', 'don hang'],
  },
  {
    id: 'mod-membership',
    label: { 'vi-VN': 'Hội viên & Pass', en: 'Membership & Passes', 'zh-CN': '会员与通行证', 'ja-JP': 'メンバーシップ', 'ko-KR': '멤버십·패스' },
    description: { 'vi-VN': '6 hạng thành viên Classic–Elite và 6 gói Pass.', en: '6 membership tiers Classic–Elite and 6 subscription passes.', 'zh-CN': '6级会员体系与6款订阅通行证。', 'ja-JP': '6段階ランクと6種類のパス。', 'ko-KR': '6개 등급과 6종 구독 패스.' },
    workspace: 'consumer',
    consumerView: 'membership',
    keywords: ['membership', 'hoi vien', 'tier', 'vip', 'pass', 'gold', 'elite'],
  },
  {
    id: 'mod-business',
    label: { 'vi-VN': 'Business OS', en: 'Business OS', 'zh-CN': '商家工作台', 'ja-JP': 'ビジネスOS', 'ko-KR': '비즈니스 OS' },
    description: { 'vi-VN': 'Vận hành doanh nghiệp: lịch, CRM, dịch vụ, bán hàng, marketing.', en: 'Enterprise workspace: calendar, CRM, services, POS, marketing.', 'zh-CN': '企业运营台：排班、CRM、服务、收银、营销。', 'ja-JP': '予約台帳、CRM、サービス、販売、マーケ管理。', 'ko-KR': '예약, CRM, 서비스, 판매, 마케팅 관리.' },
    workspace: 'business',
    keywords: ['business', 'doanh nghiep', 'crm', 'pos', 'calendar', 'marketing', 'reports'],
    requiredWorkspaceAccess: 'business',
  },
  {
    id: 'mod-training',
    label: { 'vi-VN': 'Training OS', en: 'Training OS', 'zh-CN': '教务系统', 'ja-JP': '研修OS', 'ko-KR': '교육 OS' },
    description: { 'vi-VN': 'Quản lý khóa học, điểm danh, đánh giá, cấp chứng chỉ và tuyển dụng.', en: 'Manage courses, attendance, assessments, credentials, and hiring.', 'zh-CN': '课程管理、考勤、评估、发证与招聘。', 'ja-JP': '講座、出席、評価、資格発行、求人管理。', 'ko-KR': '강의, 출석, 평가, 자격 발급, 채용 관리.' },
    workspace: 'training',
    keywords: ['training', 'dao tao', 'attendance', 'diem danh', 'credential', 'chung chi', 'assessment'],
    requiredWorkspaceAccess: 'training',
  },
  {
    id: 'mod-admin',
    label: { 'vi-VN': 'Admin Center', en: 'Admin Center', 'zh-CN': '平台管理中心', 'ja-JP': '管理センター', 'ko-KR': '관리자 센터' },
    description: { 'vi-VN': 'Xác minh đối tác, dữ liệu chuẩn, feature flags và audit logs.', en: 'Organization verification, master data, feature flags, and audits.', 'zh-CN': '机构审核、主数据、功能开关与审计日志。', 'ja-JP': '法人審査、マスタデータ、フラグ、監査ログ。', 'ko-KR': '기관 검증, 마스터 데이터, 플래그, 감사 로그.' },
    workspace: 'admin',
    keywords: ['admin', 'quan tri', 'verification', 'flags', 'audit', 'master data'],
    requiredWorkspaceAccess: 'admin',
  },
  {
    id: 'mod-demo',
    label: { 'vi-VN': 'Trung tâm Demo', en: 'Demo Center', 'zh-CN': '演示中心', 'ja-JP': 'デモセンター', 'ko-KR': '데모 센터' },
    description: { 'vi-VN': 'Chuyển đổi nhanh giữa các vai trò trong môi trường dữ liệu tách biệt.', en: 'Switch between role personas inside an isolated demo workspace.', 'zh-CN': '在隔离的演示环境中快速切换角色。', 'ja-JP': '分離されたデモ環境でロールを切替。', 'ko-KR': '분리된 데모 환경에서 역할 전환.' },
    workspace: 'demo',
    keywords: ['demo', 'persona', 'vai tro', 'reset', 'sandbox'],
  },
];
