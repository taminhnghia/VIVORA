import type { Locale } from '../shared/types.ts';

export interface ShareLocaleStrings {
  share: string;
  shareApp: string;
  modalTitle: string;
  subtitle: string;
  copyLink: string;
  copied: string;
  nativeShare: string;
  qrLabel: string;
  qrCaption: string;
  kinds: {
    app: string;
    service: string;
    product: string;
    article: string;
    provider: string;
    course: string;
    event: string;
    promotion: string;
  };
  defaultAppTitle: string;
  defaultAppDesc: string;
  close: string;
}

export const SHARE_STRINGS: Record<Locale, ShareLocaleStrings> = {
  'vi-VN': {
    share: 'Chia sẻ',
    shareApp: 'Chia sẻ web app',
    modalTitle: 'Chia sẻ lên mạng xã hội',
    subtitle: 'Gửi liên kết trực tiếp kèm ảnh đại diện xem trước hoặc mã QR.',
    copyLink: 'Sao chép liên kết',
    copied: 'Đã sao chép liên kết!',
    nativeShare: 'Chia sẻ bằng thiết bị',
    qrLabel: 'Mã QR chia sẻ nhanh',
    qrCaption: 'Quét để mở trực tiếp trên điện thoại',
    kinds: {
      app: 'Ứng dụng VIVORA',
      service: 'Dịch vụ',
      product: 'Sản phẩm',
      article: 'Bài viết',
      provider: 'Cơ sở đối tác',
      course: 'Khóa học',
      event: 'Sự kiện cộng đồng',
      promotion: 'Ưu đãi công khai',
    },
    defaultAppTitle: 'VIVORA — Sống khỏe. Tỏa sáng theo cách riêng.',
    defaultAppDesc: 'Siêu ứng dụng Sức khỏe, Làm đẹp & Wellness hợp nhất: đặt lịch, mua sắm, đào tạo và chăm sóc cá nhân.',
    close: 'Đóng',
  },
  en: {
    share: 'Share',
    shareApp: 'Share app',
    modalTitle: 'Share to social media',
    subtitle: 'Send a direct link with rich preview thumbnail or QR code.',
    copyLink: 'Copy link',
    copied: 'Link copied!',
    nativeShare: 'Share via device',
    qrLabel: 'Quick share QR code',
    qrCaption: 'Scan to open directly on mobile',
    kinds: {
      app: 'VIVORA App',
      service: 'Service',
      product: 'Product',
      article: 'Article',
      provider: 'Provider',
      course: 'Academy course',
      event: 'Community event',
      promotion: 'Public offer',
    },
    defaultAppTitle: 'VIVORA — Live Well. Shine Bright.',
    defaultAppDesc: 'Unified Health, Beauty & Wellness Super App: bookings, shopping, academy, and personal care.',
    close: 'Close',
  },
  'zh-CN': {
    share: '分享',
    shareApp: '分享应用',
    modalTitle: '分享至社交媒体',
    subtitle: '向好友或客户发送带有预览缩略图或二维码的直达链接。',
    copyLink: '复制链接',
    copied: '链接已复制！',
    nativeShare: '通过设备分享',
    qrLabel: '快速分享二维码',
    qrCaption: '扫码即可在手机直接打开',
    kinds: {
      app: 'VIVORA 应用',
      service: '服务',
      product: '产品',
      article: '文章',
      provider: '认证机构',
      course: '学院课程',
      event: '社区活动',
      promotion: '公开优惠',
    },
    defaultAppTitle: 'VIVORA — 健康生活，自然闪耀',
    defaultAppDesc: '一体化健康、美业与康养超级应用：预约、购物、学院与个人护理。',
    close: '关闭',
  },
  'ja-JP': {
    share: '共有',
    shareApp: 'アプリを共有',
    modalTitle: 'SNSでシェア',
    subtitle: 'サムネイル付きの直リンクやQRコードで共有できます。',
    copyLink: 'リンクをコピー',
    copied: 'コピーしました！',
    nativeShare: '端末で共有',
    qrLabel: '共有用QRコード',
    qrCaption: 'スマホで読み取ってすぐ開けます',
    kinds: {
      app: 'VIVORA アプリ',
      service: 'サービス',
      product: '商品',
      article: '記事',
      provider: '提携サロン',
      course: 'アカデミー講座',
      event: 'コミュニティイベント',
      promotion: '公開キャンペーン',
    },
    defaultAppTitle: 'VIVORA — 健やかに、自分らしく輝く。',
    defaultAppDesc: '予約・ショッピング・アカデミー・パーソナルケアを統合したウェルネスアプリ。',
    close: '閉じる',
  },
  'ko-KR': {
    share: '공유',
    shareApp: '앱 공유',
    modalTitle: '소셜 미디어 공유',
    subtitle: '미리보기 썸네일 또는 QR 코드가 포함된 링크를 공유하세요.',
    copyLink: '링크 복사',
    copied: '링크가 복사되었습니다!',
    nativeShare: '기기로 공유',
    qrLabel: '공유용 QR 코드',
    qrCaption: '모바일에서 스캔하여 바로 열기',
    kinds: {
      app: 'VIVORA 앱',
      service: '서비스',
      product: '제품',
      article: '아티클',
      provider: '인증 파트너',
      course: '아카데미 과정',
      event: '커뮤니티 이벤트',
      promotion: '공개 프로모션',
    },
    defaultAppTitle: 'VIVORA — 건강한 삶, 나만의 빛.',
    defaultAppDesc: '예약, 쇼핑, 아카데미, 퍼스널 케어를 하나로 연결한 웰니스 슈퍼앱.',
    close: '닫기',
  },
};
