import type { Locale } from '../shared/types.ts';

export interface V5LocaleStrings {
  geo: {
    title: string;
    allMarkets: string;
    verifiedOnly: string;
    radius: string;
    nearMe: string;
    hideList: string;
    showList: string;
    syntheticNotice: string;
    tileFallback: string;
    webglFallback: string;
    geoUnavailable: string;
    geoRequesting: string;
    geoDenied: string;
    noResults: string;
    consultation: string;
    book: string;
    verified: string;
    clustersLabel: string;
  };
  media: {
    actualImported: string;
    scalableTarget: string;
    duplicateHashes: string;
    brokenImages: string;
    registryTitle: string;
    searchPlaceholder: string;
    allCategories: string;
    syntheticLabel: string;
    licensedLabel: string;
  };
  mirror: {
    title: string;
    subtitle: string;
    privateBadge: string;
    consentTitle: string;
    consentBody: string;
    makeupTitle: string;
    hairTitle: string;
    journalTitle: string;
    stateGated: string;
    stateAvailable: string;
    noteMakeup: string;
    noteHair: string;
    noteJournal: string;
    journalHeading: string;
    hydrationPlaceholder: string;
    routinePlaceholder: string;
    saveEntry: string;
    consentRequiredBtn: string;
    exportBtn: string;
    deleteBtn: string;
    savedToast: string;
    deletedToast: string;
    emptyJournal: string;
    onDeviceToggle: string;
  };
  community: {
    title: string;
    subtitle: string;
    reserveSeat: string;
    registered: string;
    registeredToast: string;
  };
}

export const V5_STRINGS: Record<Locale, V5LocaleStrings> = {
  'vi-VN': {
    geo: {
      title: 'Bản đồ GEO',
      allMarkets: 'Tất cả thị trường (8 TP)',
      verifiedOnly: 'Chỉ đã xác minh',
      radius: 'Bán kính',
      nearMe: 'Gần tôi',
      hideList: 'Ẩn danh sách',
      showList: 'Hiện danh sách',
      syntheticNotice: 'Tọa độ mô phỏng cho Demo · không phải địa chỉ hoạt động thực tế',
      tileFallback: 'Không tải được bản đồ nền — danh sách đồng bộ vẫn hoạt động đầy đủ.',
      webglFallback: 'Trình duyệt không hỗ trợ WebGL — đang dùng chế độ danh sách đồng bộ.',
      geoUnavailable: 'Trình duyệt không hỗ trợ định vị.',
      geoRequesting: 'Đang lấy vị trí...',
      geoDenied: 'Từ chối quyền vị trí — hãy chọn thành phố thủ công.',
      noResults: 'Không có địa điểm phù hợp bộ lọc hoặc bán kính hiện tại.',
      consultation: 'Tư vấn',
      book: 'Đặt lịch',
      verified: 'Đã xác minh',
      clustersLabel: 'điểm cụm',
    },
    media: {
      actualImported: 'Tài nguyên đã nhập thực tế',
      scalableTarget: 'Mục tiêu danh mục mở rộng',
      duplicateHashes: 'Mã băm trùng lặp',
      brokenImages: 'Ảnh lỗi',
      registryTitle: 'Kho quản trị tài nguyên ảnh',
      searchPlaceholder: 'Tìm mã ảnh hoặc mô tả...',
      allCategories: 'Tất cả nhóm',
      syntheticLabel: 'Ảnh biên tập tổng hợp',
      licensedLabel: 'Có bản quyền',
    },
    mirror: {
      title: 'VIVORA Beauty Studio & Nhật ký da',
      subtitle: 'Không gian chăm sóc cá nhân có kiểm soát đồng ý. Không chẩn đoán y tế, không chấm điểm ngoại hình và không giả lập AR.',
      privateBadge: 'Riêng tư mặc định',
      consentTitle: 'Đồng ý xử lý trên thiết bị:',
      consentBody: 'Tôi xác nhận thử trang điểm/kiểu tóc ảo yêu cầu công nghệ WebAR tương thích (hiện đang khóa tính năng), và ghi chú da của tôi luôn riêng tư dưới quyền kiểm soát của tôi.',
      makeupTitle: 'Thử trang điểm ảo',
      hairTitle: 'Thử kiểu & màu tóc',
      journalTitle: 'Nhật ký dưỡng da',
      stateGated: 'Khóa tính năng',
      stateAvailable: 'Khả dụng',
      noteMakeup: 'Cần tích hợp WebAR bản quyền',
      noteHair: 'Cần xử lý phân vùng trên thiết bị',
      noteJournal: 'Lưu riêng tư theo tài khoản',
      journalHeading: 'Nhật ký chăm sóc da cá nhân',
      hydrationPlaceholder: 'Cảm nhận độ ẩm / sự dễ chịu của da...',
      routinePlaceholder: 'Sản phẩm / các bước đã dùng...',
      saveEntry: 'Lưu ghi chú riêng tư',
      consentRequiredBtn: 'Xác nhận đồng ý ở trên để lưu',
      exportBtn: 'Xuất JSON',
      deleteBtn: 'Xóa',
      savedToast: 'Đã lưu ghi chú dưỡng da riêng tư.',
      deletedToast: 'Đã xóa ghi chú dưỡng da.',
      emptyJournal: 'Chưa có ghi chú dưỡng da nào.',
      onDeviceToggle: 'Chỉ lưu trên thiết bị (không đồng bộ máy chủ)',
    },
    community: {
      title: 'Cộng đồng & Sự kiện Wellness',
      subtitle: 'Workshop, hội thảo kiến thức và hoạt động lối sống cân bằng tại Việt Nam.',
      reserveSeat: 'Đăng ký tham gia',
      registered: 'Đã đăng ký',
      registeredToast: 'Đã đăng ký sự kiện',
    },
  },
  en: {
    geo: {
      title: 'GEO Map',
      allMarkets: 'All Markets (8 Cities)',
      verifiedOnly: 'Verified Only',
      radius: 'Radius',
      nearMe: 'Near Me',
      hideList: 'Hide List',
      showList: 'Show List',
      syntheticNotice: 'Synthetic demo coordinates · not real operating addresses',
      tileFallback: 'Map tile provider unreachable — synchronized list remains active.',
      webglFallback: 'WebGL renderer unavailable — using synchronized directory list.',
      geoUnavailable: 'Geolocation unavailable in this browser.',
      geoRequesting: 'Requesting location...',
      geoDenied: 'Location permission denied — use manual city filter.',
      noResults: 'No locations match the current radius or filters.',
      consultation: 'Consultation',
      book: 'Book',
      verified: 'Verified',
      clustersLabel: 'clustered',
    },
    media: {
      actualImported: 'Actual Imported Assets',
      scalableTarget: 'Scalable Catalog Target',
      duplicateHashes: 'Duplicate Hashes',
      brokenImages: 'Broken Images',
      registryTitle: 'Curated Media Asset Registry',
      searchPlaceholder: 'Search asset ID or alt text...',
      allCategories: 'All Categories',
      syntheticLabel: 'Synthetic editorial',
      licensedLabel: 'Licensed',
    },
    mirror: {
      title: 'VIVORA Beauty Studio & Skin Journal',
      subtitle: 'Consent-gated personal care workspace. No medical diagnosis, no attractiveness scores, and no fabricated AR try-on.',
      privateBadge: 'Private by Default',
      consentTitle: 'Explicit On-Device Consent:',
      consentBody: 'I acknowledge virtual makeup/hairstyle previews require a compatible AR engine (currently feature-gated), and my personal skincare records stay strictly private under my control.',
      makeupTitle: 'Virtual Makeup Try-On',
      hairTitle: 'Hairstyle & Color Preview',
      journalTitle: 'Skincare Journal',
      stateGated: 'Feature-Gated',
      stateAvailable: 'Available',
      noteMakeup: 'Awaiting licensed WebAR SDK',
      noteHair: 'On-device segmentation required',
      noteJournal: 'Private account persistence',
      journalHeading: 'Personal Skincare Journal',
      hydrationPlaceholder: 'Skin comfort / hydration observation...',
      routinePlaceholder: 'Products / routine steps applied...',
      saveEntry: 'Save Private Entry',
      consentRequiredBtn: 'Check Consent Above to Log Entry',
      exportBtn: 'Export JSON',
      deleteBtn: 'Delete',
      savedToast: 'Saved private skincare journal entry.',
      deletedToast: 'Deleted skincare journal entry.',
      emptyJournal: 'No skincare journal entries yet.',
      onDeviceToggle: 'Keep on this device only (do not sync to server)',
    },
    community: {
      title: 'Community & Wellness Events',
      subtitle: 'Workshops, seminars, and balanced lifestyle activities across Vietnam.',
      reserveSeat: 'Reserve Seat',
      registered: 'Registered',
      registeredToast: 'Registered for event',
    },
  },
  'zh-CN': {
    geo: {
      title: 'GEO 地图',
      allMarkets: '全部市场（8城）',
      verifiedOnly: '仅已认证',
      radius: '半径',
      nearMe: '附近',
      hideList: '隐藏列表',
      showList: '显示列表',
      syntheticNotice: '演示合成坐标 · 非真实营业地址',
      tileFallback: '地图瓦片暂不可用 — 同步列表仍可正常使用。',
      webglFallback: '当前环境不支持 WebGL — 已切换至列表视图。',
      geoUnavailable: '浏览器不支持定位功能。',
      geoRequesting: '正在获取位置...',
      geoDenied: '定位权限被拒绝 — 请手动选择城市。',
      noResults: '当前半径或筛选条件下无匹配地点。',
      consultation: '咨询',
      book: '预约',
      verified: '已认证',
      clustersLabel: '聚合点',
    },
    media: {
      actualImported: '实际已导入素材',
      scalableTarget: '扩展目标总量',
      duplicateHashes: '重复哈希',
      brokenImages: '失效图片',
      registryTitle: '精选媒体资产库',
      searchPlaceholder: '搜索资产编号或描述...',
      allCategories: '全部分类',
      syntheticLabel: '合成编辑图',
      licensedLabel: '已授权',
    },
    mirror: {
      title: 'VIVORA 美妆工作室与护肤日志',
      subtitle: '需授权的个人护理空间。不提供医疗诊断、不评分外貌、不伪造 AR 效果。',
      privateBadge: '默认私密',
      consentTitle: '明确设备端授权：',
      consentBody: '本人知晓虚拟试妆/发型预览需兼容的 AR 引擎（当前功能受控），个人护肤记录严格私密保存。',
      makeupTitle: '虚拟试妆',
      hairTitle: '发型与发色预览',
      journalTitle: '护肤日志',
      stateGated: '功能受控',
      stateAvailable: '可用',
      noteMakeup: '待接入授权 WebAR SDK',
      noteHair: '需设备端图像分割',
      noteJournal: '账户私密持久化',
      journalHeading: '个人护肤日志',
      hydrationPlaceholder: '肤感与保湿观察...',
      routinePlaceholder: '使用的产品或步骤...',
      saveEntry: '保存私密记录',
      consentRequiredBtn: '请先勾选上方授权',
      exportBtn: '导出 JSON',
      deleteBtn: '删除',
      savedToast: '已保存私密护肤记录。',
      deletedToast: '已删除护肤记录。',
      emptyJournal: '暂无护肤记录。',
      onDeviceToggle: '仅保存在本设备（不同步至服务器）',
    },
    community: {
      title: '社区与康养活动',
      subtitle: '越南各地工作坊、知识讲座与健康生活方式聚会。',
      reserveSeat: '预约席位',
      registered: '已报名',
      registeredToast: '已成功报名活动',
    },
  },
  'ja-JP': {
    geo: {
      title: 'GEOマップ',
      allMarkets: '全エリア（8都市）',
      verifiedOnly: '認証済みのみ',
      radius: '半径',
      nearMe: '現在地周辺',
      hideList: 'リストを隠す',
      showList: 'リスト表示',
      syntheticNotice: 'デモ用の合成座標 · 実在の営業住所ではありません',
      tileFallback: '地図タイルに接続できません — リスト表示は継続利用できます。',
      webglFallback: 'WebGL非対応のため、同期リストを表示しています。',
      geoUnavailable: 'このブラウザは位置情報に対応していません。',
      geoRequesting: '位置情報を取得中...',
      geoDenied: '位置情報が許可されませんでした — 都市を手動選択してください。',
      noResults: '条件に一致する店舗がありません。',
      consultation: '相談',
      book: '予約',
      verified: '認証済',
      clustersLabel: '件クラスタ',
    },
    media: {
      actualImported: '実取込アセット数',
      scalableTarget: '拡張目標総数',
      duplicateHashes: '重複ハッシュ',
      brokenImages: 'リンク切れ',
      registryTitle: 'メディア資産レジストリ',
      searchPlaceholder: 'IDや説明文で検索...',
      allCategories: 'すべての分類',
      syntheticLabel: '合成エディトリアル',
      licensedLabel: 'ライセンス済',
    },
    mirror: {
      title: 'VIVORA ビューティースタジオ＆肌記録',
      subtitle: '同意制のパーソナルケア空間。医療診断・外見スコア・偽AR表示は行いません。',
      privateBadge: '既定で非公開',
      consentTitle: '端末内処理への明示的同意：',
      consentBody: 'バーチャルメイク・髪型プレビューは対応ARエンジンが必要（現在機能制限中）であり、肌記録は常に非公開で管理されることを理解します。',
      makeupTitle: 'バーチャルメイク試着',
      hairTitle: '髪型・髪色プレビュー',
      journalTitle: 'スキンケア日記',
      stateGated: '機能制限中',
      stateAvailable: '利用可能',
      noteMakeup: 'WebAR SDK連携待ち',
      noteHair: '端末内セグメンテーション要',
      noteJournal: 'アカウント別非公開保存',
      journalHeading: '個人スキンケア日記',
      hydrationPlaceholder: 'うるおいや肌のコンディション...',
      routinePlaceholder: '使用製品・ケア手順...',
      saveEntry: '非公開で保存',
      consentRequiredBtn: '上の同意欄にチェックしてください',
      exportBtn: 'JSON出力',
      deleteBtn: '削除',
      savedToast: 'スキンケア日記を保存しました。',
      deletedToast: 'スキンケア日記を削除しました。',
      emptyJournal: 'まだ記録がありません。',
      onDeviceToggle: 'この端末のみに保存（サーバー同期なし）',
    },
    community: {
      title: 'コミュニティ＆イベント',
      subtitle: 'ベトナム各地のワークショップや健康セミナー。',
      reserveSeat: '席を予約',
      registered: '申込済',
      registeredToast: 'イベントに申し込みました',
    },
  },
  'ko-KR': {
    geo: {
      title: 'GEO 지도',
      allMarkets: '전체 지역 (8개 도시)',
      verifiedOnly: '인증됨만',
      radius: '반경',
      nearMe: '내 주변',
      hideList: '목록 숨기기',
      showList: '목록 보기',
      syntheticNotice: '데모용 합성 좌표 · 실제 영업 주소가 아닙니다',
      tileFallback: '지도 타일을 불러올 수 없습니다 — 목록 보기는 계속 사용 가능합니다.',
      webglFallback: 'WebGL을 사용할 수 없어 동기화 목록으로 표시합니다.',
      geoUnavailable: '브라우저가 위치 정보를 지원하지 않습니다.',
      geoRequesting: '위치를 확인하는 중...',
      geoDenied: '위치 권한이 거부되었습니다 — 도시를 직접 선택하세요.',
      noResults: '현재 조건에 맞는 장소가 없습니다.',
      consultation: '상담',
      book: '예약',
      verified: '인증됨',
      clustersLabel: '개 클러스터',
    },
    media: {
      actualImported: '실제 등록 자산',
      scalableTarget: '확장 목표 총수',
      duplicateHashes: '중복 해시',
      brokenImages: '깨진 이미지',
      registryTitle: '미디어 자산 레지스트리',
      searchPlaceholder: '자산 ID 또는 설명 검색...',
      allCategories: '전체 카테고리',
      syntheticLabel: '합성 에디토리얼',
      licensedLabel: '라이선스됨',
    },
    mirror: {
      title: 'VIVORA 뷰티 스튜디오 & 스킨 저널',
      subtitle: '동의 기반 개인 케어 공간입니다. 의료 진단, 외모 점수, 가상 AR 모의 연출을 제공하지 않습니다.',
      privateBadge: '기본 비공개',
      consentTitle: '기기 내 처리 명시적 동의:',
      consentBody: '가상 메이크업/헤어스타일 미리보기는 호환 AR 엔진이 필요하며(현재 기능 제한), 개인 피부 기록은 본인만 접근 가능함을 확인합니다.',
      makeupTitle: '가상 메이크업 체험',
      hairTitle: '헤어스타일/컬러 미리보기',
      journalTitle: '스킨케어 저널',
      stateGated: '기능 제한됨',
      stateAvailable: '사용 가능',
      noteMakeup: 'WebAR SDK 연동 대기',
      noteHair: '기기 내 세그멘테이션 필요',
      noteJournal: '계정별 비공개 저장',
      journalHeading: '개인 스킨케어 저널',
      hydrationPlaceholder: '수분감 / 피부 컨디션 메모...',
      routinePlaceholder: '사용 제품 / 케어 단계...',
      saveEntry: '비공개로 저장',
      consentRequiredBtn: '위 동의 항목을 선택하세요',
      exportBtn: 'JSON 내보내기',
      deleteBtn: '삭제',
      savedToast: '스킨케어 기록을 저장했습니다.',
      deletedToast: '스킨케어 기록을 삭제했습니다.',
      emptyJournal: '아직 저장된 기록이 없습니다.',
      onDeviceToggle: '이 기기에만 저장(서버 동기화 안 함)',
    },
    community: {
      title: '커뮤니티 & 웰니스 이벤트',
      subtitle: '베트남 전역의 워크숍, 세미나 및 균형 잡힌 라이프스타일 활동.',
      reserveSeat: '자리 예약',
      registered: '신청 완료',
      registeredToast: '이벤트에 신청되었습니다',
    },
  },
};
