import type { Locale } from '../shared/types.ts';

export interface V7LocaleStrings {
  integrations: {
    tabLabel: string;
    title: string;
    subtitle: string;
    configured: string;
    notConfigured: string;
    runTest: string;
    testing: string;
    untested: string;
    testOk: string;
    testError: string;
    secretNotice: string;
    requiredKeys: string;
    setupGuide: string;
  };
  system: {
    versionLabel: string;
    releaseLabel: string;
    baselineLabel: string;
    toolchainLabel: string;
  };
  pwa: {
    installBtn: string;
    iosBtn: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineBanner: string;
  };
}

export const V7_STRINGS: Record<Locale, V7LocaleStrings> = {
  'vi-VN': {
    integrations: {
      tabLabel: 'Sẵn sàng tích hợp',
      title: 'Trung tâm sẵn sàng tích hợp',
      subtitle: 'Theo dõi cấu hình một lần cho cơ sở dữ liệu, định danh, thanh toán và hạ tầng.',
      configured: 'Đã cấu hình',
      notConfigured: 'Chưa cấu hình',
      runTest: 'Kiểm tra kết nối',
      testing: 'Đang kiểm tra…',
      untested: 'Chưa kiểm tra',
      testOk: 'Đạt',
      testError: 'Lỗi kết nối',
      secretNotice: 'Không bao giờ hiển thị giá trị khóa bí mật trên trình duyệt.',
      requiredKeys: 'Biến môi trường yêu cầu',
      setupGuide: 'Tài liệu thiết lập',
    },
    system: {
      versionLabel: 'Phiên bản ứng dụng',
      releaseLabel: 'Bản phát hành',
      baselineLabel: 'Mốc cơ sở',
      toolchainLabel: 'Môi trường biên dịch',
    },
    pwa: {
      installBtn: 'Cài đặt ứng dụng',
      iosBtn: 'Cài trên iOS',
      iosTitle: 'Cài đặt VIVORA trên iPhone / iPad',
      iosStep1: '1. Nhấn nút Chia sẻ trên thanh công cụ Safari.',
      iosStep2: '2. Cuộn xuống và chọn Thêm vào Màn hình chính.',
      close: 'Đóng',
      offlineBanner: 'Đang ngoại tuyến — Chỉ dùng trang tĩnh, dữ liệu riêng tư không được lưu bộ đệm.',
    },
  },
  en: {
    integrations: {
      tabLabel: 'Integrations',
      title: 'Integration Readiness Center',
      subtitle: 'Track one-time setup for database, identity, payments, and hosting services.',
      configured: 'Configured',
      notConfigured: 'Not configured',
      runTest: 'Test connection',
      testing: 'Testing…',
      untested: 'Untested',
      testOk: 'Healthy',
      testError: 'Error',
      secretNotice: 'Secret values are never exposed to the browser.',
      requiredKeys: 'Required variables',
      setupGuide: 'Setup guide',
    },
    system: {
      versionLabel: 'App version',
      releaseLabel: 'Release',
      baselineLabel: 'Baseline',
      toolchainLabel: 'Toolchain',
    },
    pwa: {
      installBtn: 'Install app',
      iosBtn: 'Install on iOS',
      iosTitle: 'Install VIVORA on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      close: 'Close',
      offlineBanner: 'Offline mode — Only public static pages are cached; private data stays uncached.',
    },
  },
  'zh-CN': {
    integrations: {
      tabLabel: '集成就绪',
      title: '集成就绪中心',
      subtitle: '管理数据库、身份验证、支付与托管服务的一次性配置状态。',
      configured: '已配置',
      notConfigured: '未配置',
      runTest: '测试连接',
      testing: '测试中…',
      untested: '未测试',
      testOk: '正常',
      testError: '连接异常',
      secretNotice: '浏览器端绝不显示任何密钥内容。',
      requiredKeys: '所需环境变量',
      setupGuide: '配置文档',
    },
    system: {
      versionLabel: '应用版本',
      releaseLabel: '发行版',
      baselineLabel: '基线提交',
      toolchainLabel: '工具链',
    },
    pwa: {
      installBtn: '安装应用',
      iosBtn: '在 iOS 上安装',
      iosTitle: '在 iPhone / iPad 上安装 VIVORA',
      iosStep1: '1. 点击 Safari 工具栏中的分享按钮。',
      iosStep2: '2. 向下滚动并选择添加到主屏幕。',
      close: '关闭',
      offlineBanner: '当前处于离线状态 — 仅缓存静态页面，私密数据绝不缓存。',
    },
  },
  'ja-JP': {
    integrations: {
      tabLabel: '連携準備状況',
      title: '外部連携レディネスセンター',
      subtitle: 'データベース・認証・決済・ホスティングの初期設定状況を確認します。',
      configured: '設定済み',
      notConfigured: '未設定',
      runTest: '接続テスト',
      testing: 'テスト中…',
      untested: '未テスト',
      testOk: '正常',
      testError: '接続エラー',
      secretNotice: 'シークレット値はブラウザに一切表示されません。',
      requiredKeys: '必要な環境変数',
      setupGuide: '設定ガイド',
    },
    system: {
      versionLabel: 'アプリバージョン',
      releaseLabel: 'リリース',
      baselineLabel: 'ベースライン',
      toolchainLabel: 'ツールチェーン',
    },
    pwa: {
      installBtn: 'アプリをインストール',
      iosBtn: 'iOS に追加',
      iosTitle: 'iPhone / iPad に VIVORA を追加',
      iosStep1: '1. Safari の共有ボタンをタップします。',
      iosStep2: '2. 「ホーム画面に追加」を選択します。',
      close: '閉じる',
      offlineBanner: 'オフライン中です — 静的ページのみ利用可能で、個人データはキャッシュされません。',
    },
  },
  'ko-KR': {
    integrations: {
      tabLabel: '연동 준비',
      title: '연동 준비 센터',
      subtitle: '데이터베이스, 인증, 결제, 호스팅 서비스의 초기 설정 상태를 확인합니다.',
      configured: '설정 완료',
      notConfigured: '미설정',
      runTest: '연결 테스트',
      testing: '테스트 중…',
      untested: '미테스트',
      testOk: '정상',
      testError: '연결 오류',
      secretNotice: '비밀 키 값은 브라우저에 절대 노출되지 않습니다.',
      requiredKeys: '필수 환경 변수',
      setupGuide: '설정 가이드',
    },
    system: {
      versionLabel: '앱 버전',
      releaseLabel: '릴리스',
      baselineLabel: '기준 커밋',
      toolchainLabel: '툴체인',
    },
    pwa: {
      installBtn: '앱 설치',
      iosBtn: 'iOS에 설치',
      iosTitle: 'iPhone / iPad에 VIVORA 설치',
      iosStep1: '1. Safari 도구 모음의 공유 버튼을 누르세요.',
      iosStep2: '2. 아래로 스크롤하여 홈 화면에 추가를 선택하세요.',
      close: '닫기',
      offlineBanner: '오프라인 모드 — 정적 페이지만 캐시되며 개인 데이터는 캐시되지 않습니다.',
    },
  },
};
