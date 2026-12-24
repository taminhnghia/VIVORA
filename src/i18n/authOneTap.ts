import type { Locale } from '../shared/types.ts';

export interface OneTapStrings {
  badge: string;
  title: string;
  subtitle: string;
  googleReadyNote: string;
  googlePendingNote: string;
  emailDivider: string;
  rolesTitle: string;
  demoTag: string;
  roles: {
    consumer: { label: string; desc: string };
    business_owner: { label: string; desc: string };
    professional: { label: string; desc: string };
    supplier: { label: string; desc: string };
    platform_admin: { label: string; desc: string };
  };
  oneTapJoined: string;
}

export const AUTH_ONE_TAP_STRINGS: Record<Locale, OneTapStrings> = {
  'vi-VN': {
    badge: '1 chạm · Không cần mật khẩu',
    title: 'Chọn vai trò hoặc tiếp tục với Google',
    subtitle: 'Một tài khoản VIVORA duy nhất cho khách hàng, chuyên gia, chủ cơ sở và đối tác.',
    googleReadyNote: 'Xác thực trực tiếp bằng Google ID Token chính thức.',
    googlePendingNote: 'Chưa gắn GOOGLE_CLIENT_ID — bấm 1 chạm bên dưới để vào nhanh chế độ Demo cô lập.',
    emailDivider: 'Hoặc dùng email & mật khẩu',
    rolesTitle: 'Vào nhanh 1 chạm theo vai trò',
    demoTag: 'Demo',
    roles: {
      consumer: { label: 'Thành viên cá nhân', desc: 'Đặt lịch, mua sắm & tích điểm' },
      business_owner: { label: 'Chủ cơ sở / Spa', desc: 'Quản trị Business OS & doanh thu' },
      professional: { label: 'Chuyên gia / KTV', desc: 'Lịch hẹn, hồ sơ & chứng chỉ' },
      supplier: { label: 'Nhà cung cấp B2B', desc: 'Kho sỉ, báo giá & RFQ' },
      platform_admin: { label: 'Quản trị hệ thống', desc: 'Duyệt đối tác & kiểm soát' },
    },
    oneTapJoined: 'Đã vào nhanh vai trò',
  },
  en: {
    badge: '1-Tap · Passwordless',
    title: 'Pick a role or continue with Google',
    subtitle: 'One unified VIVORA account for members, pros, business owners, and suppliers.',
    googleReadyNote: 'Verified directly with official Google ID Token.',
    googlePendingNote: 'GOOGLE_CLIENT_ID not configured — tap any role below for instant isolated Demo entry.',
    emailDivider: 'Or use email & password',
    rolesTitle: '1-Tap Role Quick Start',
    demoTag: 'Demo',
    roles: {
      consumer: { label: 'Member', desc: 'Book, shop & earn rewards' },
      business_owner: { label: 'Business Owner', desc: 'Run Business OS & revenue' },
      professional: { label: 'Professional', desc: 'Schedule, profile & credentials' },
      supplier: { label: 'B2B Supplier', desc: 'Wholesale catalog & RFQs' },
      platform_admin: { label: 'Platform Admin', desc: 'Approvals & control tower' },
    },
    oneTapJoined: 'Signed in as',
  },
  'zh-CN': {
    badge: '一键进入 · 免密码',
    title: '选择角色或使用 Google 继续',
    subtitle: '一个 VIVORA 账号，联通会员、专家、门店与供应链伙伴。',
    googleReadyNote: '通过官方 Google ID 令牌直接验证。',
    googlePendingNote: '尚未配置 GOOGLE_CLIENT_ID — 点击下方角色即可一键进入隔离演示环境。',
    emailDivider: '或使用邮箱与密码',
    rolesTitle: '一键角色快速体验',
    demoTag: '演示',
    roles: {
      consumer: { label: '个人会员', desc: '预约、购物与积分奖励' },
      business_owner: { label: '门店主理人', desc: '经营 Business OS 与营收' },
      professional: { label: '专业技师', desc: '排班、档案与资质' },
      supplier: { label: 'B2B 供应商', desc: '批发目录与询价单' },
      platform_admin: { label: '平台管理', desc: '审核与控制台' },
    },
    oneTapJoined: '已快速进入',
  },
  'ja-JP': {
    badge: 'ワンタップ · パスワード不要',
    title: '役割を選択、または Google で続行',
    subtitle: '1つの VIVORA アカウントで会員・専門家・オーナー・取引先へ。',
    googleReadyNote: '公式 Google ID トークンで安全に認証されます。',
    googlePendingNote: 'GOOGLE_CLIENT_ID 未設定のため、下の役割から分離デモへ即ログインできます。',
    emailDivider: 'またはメールとパスワード',
    rolesTitle: '役割別ワンタップ体験',
    demoTag: 'デモ',
    roles: {
      consumer: { label: 'メンバー', desc: '予約・購入・ポイント' },
      business_owner: { label: 'サロンオーナー', desc: 'Business OS・売上管理' },
      professional: { label: 'プロフェッショナル', desc: 'シフト・資格・実績' },
      supplier: { label: 'B2B サプライヤー', desc: '卸カタログ・見積依頼' },
      platform_admin: { label: 'プラットフォーム管理', desc: '審査・コントロール' },
    },
    oneTapJoined: 'ログイン完了：',
  },
  'ko-KR': {
    badge: '원탭 · 비밀번호 없음',
    title: '역할을 선택하거나 Google로 계속',
    subtitle: '하나의 VIVORA 계정으로 멤버, 전문가, 매장, 파트너까지 연결하세요.',
    googleReadyNote: '공식 Google ID 토큰으로 직접 인증됩니다.',
    googlePendingNote: 'GOOGLE_CLIENT_ID 미설정 — 아래 역할을 눌러 격리된 데모 모드로 바로 시작하세요.',
    emailDivider: '또는 이메일 및 비밀번호',
    rolesTitle: '역할별 원탭 빠른 시작',
    demoTag: '데모',
    roles: {
      consumer: { label: '개인 멤버', desc: '예약, 쇼핑 & 리워드' },
      business_owner: { label: '매장 대표', desc: 'Business OS & 매출 관리' },
      professional: { label: '전문가', desc: '스케줄, 프로필 & 자격증' },
      supplier: { label: 'B2B 공급사', desc: '도매 카탈로그 & RFQ' },
      platform_admin: { label: '플랫폼 관리자', desc: '승인 & 컨트롤 타워' },
    },
    oneTapJoined: '빠른 로그인 완료:',
  },
};
