import { Download, Palette, X } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { Locale } from '../shared/types.ts';

const BRAND_KIT_COPY: Record<
  Locale,
  {
    trigger: string;
    title: string;
    subtitle: string;
    download: string;
    close: string;
    logoTitle: string;
    logoDesc: string;
    avatarTitle: string;
    avatarDesc: string;
    faviconTitle: string;
    faviconDesc: string;
    thumbTitle: string;
    thumbDesc: string;
  }
> = {
  'vi-VN': {
    trigger: 'Bộ nhận diện',
    title: 'Bộ nhận diện thương hiệu VIVORA',
    subtitle: 'Xem trước và tải trực tiếp Logo, Avatar, Favicon và ảnh Thumbnail chia sẻ.',
    download: 'Tải về',
    close: 'Đóng',
    logoTitle: 'Logo đầy đủ (Wordmark)',
    logoDesc: 'Nền kem ngà #F8F5ED · 1408×768 JPG',
    avatarTitle: 'Avatar thương hiệu',
    avatarDesc: 'Nền xanh ngọc #164B43 · 1024×1024 JPG + PWA 512px PNG',
    faviconTitle: 'Favicon trình duyệt',
    faviconDesc: 'Biểu tượng V + giọt tinh chất tối giản · SVG, ICO, 32px PNG',
    thumbTitle: 'Thumbnail chia sẻ (OpenGraph)',
    thumbDesc: 'Ảnh bìa mạng xã hội 16:9 · 1408×768 JPG',
  },
  en: {
    trigger: 'Brand Kit',
    title: 'VIVORA Brand Identity Kit',
    subtitle: 'Preview and download the official Logo, Avatar, Favicon, and OpenGraph Thumbnail.',
    download: 'Download',
    close: 'Close',
    logoTitle: 'Full Logo (Wordmark)',
    logoDesc: 'Warm ivory #F8F5ED · 1408×768 JPG',
    avatarTitle: 'Brand Avatar',
    avatarDesc: 'Deep emerald #164B43 · 1024×1024 JPG + PWA 512px PNG',
    faviconTitle: 'Browser Favicon',
    faviconDesc: 'Simplified bold V + droplet · SVG, ICO, 32px PNG',
    thumbTitle: 'Social Share Thumbnail (OG)',
    thumbDesc: '16:9 editorial social card · 1408×768 JPG',
  },
  'zh-CN': {
    trigger: '品牌套件',
    title: 'VIVORA 品牌视觉套件',
    subtitle: '预览并下载官方 Logo、头像、网站图标与社交分享封面。',
    download: '下载',
    close: '关闭',
    logoTitle: '完整横版 Logo',
    logoDesc: '暖象牙白底 #F8F5ED · 1408×768 JPG',
    avatarTitle: '品牌头像',
    avatarDesc: '祖母绿底 #164B43 · 1024×1024 JPG + PWA 512px PNG',
    faviconTitle: '浏览器图标 (Favicon)',
    faviconDesc: '简约加粗 V 字水滴 · SVG, ICO, 32px PNG',
    thumbTitle: '社交分享封面 (OG)',
    thumbDesc: '16:9 分享卡片 · 1408×768 JPG',
  },
  'ja-JP': {
    trigger: 'ブランドキット',
    title: 'VIVORA ブランドキット',
    subtitle: '公式ロゴ・アバター・ファビコン・OGサムネイルを確認・ダウンロードできます。',
    download: '保存',
    close: '閉じる',
    logoTitle: 'フルロゴ（ワードマーク）',
    logoDesc: 'アイボリー背景 #F8F5ED · 1408×768 JPG',
    avatarTitle: 'ブランドアバター',
    avatarDesc: 'エメラルド背景 #164B43 · 1024×1024 JPG + PWA 512px PNG',
    faviconTitle: 'ファビコン',
    faviconDesc: 'シンプルなV＆ドロップ · SVG, ICO, 32px PNG',
    thumbTitle: 'SNSシェア用サムネイル (OG)',
    thumbDesc: '16:9 シェアカード · 1408×768 JPG',
  },
  'ko-KR': {
    trigger: '브랜드 키트',
    title: 'VIVORA 브랜드 키트',
    subtitle: '공식 로고, 아바타, 파비콘 및 SNS 썸네일을 미리 보고 다운로드하세요.',
    download: '다운로드',
    close: '닫기',
    logoTitle: '전체 로고 (워드마크)',
    logoDesc: '아이보리 배경 #F8F5ED · 1408×768 JPG',
    avatarTitle: '브랜드 아바타',
    avatarDesc: '에메랄드 배경 #164B43 · 1024×1024 JPG + PWA 512px PNG',
    faviconTitle: '브라우저 파비콘',
    faviconDesc: '심플 V & 드롭 마크 · SVG, ICO, 32px PNG',
    thumbTitle: 'SNS 썸네일 (OpenGraph)',
    thumbDesc: '16:9 공유 카드 · 1408×768 JPG',
  },
};

export const BrandKitTriggerButton: React.FC = () => {
  const { locale } = useApp();
  const c = BRAND_KIT_COPY[locale];
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="vivora-btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2] hover:border-[#164B43] dark:hover:border-[#8EAEA0] cursor-pointer"
      >
        <Palette className="w-3.5 h-3.5 text-[#164B43] dark:text-[#8EAEA0]" />
        <span>{c.trigger}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={c.title}
        >
          <div className="vivora-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl">
            <div className="sticky top-0 z-10 px-5 py-3.5 bg-[#FFFFFF] dark:bg-[#18201E] border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{c.title}</h2>
                <p className="text-[11px] text-[#6F7D79]">{c.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={c.close}
                className="p-1.5 rounded-md hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 grid sm:grid-cols-2 gap-4">
              {/* Logo */}
              <div className="rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 overflow-hidden bg-[#F8F5ED] dark:bg-[#111715]">
                <div className="aspect-[16/9] bg-[#F8F5ED] overflow-hidden">
                  <img
                    src="/images/vivora_logo_full.jpg"
                    alt={c.logoTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{c.logoTitle}</p>
                    <p className="text-[10px] text-[#6F7D79]">{c.logoDesc}</p>
                  </div>
                  <a
                    href="/images/vivora_logo_full.jpg"
                    download="vivora-logo.jpg"
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#164B43] text-[#F8F5ED] text-[11px] font-semibold"
                  >
                    <Download className="w-3 h-3" />
                    JPG
                  </a>
                </div>
              </div>

              {/* Thumbnail OG */}
              <div className="rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 overflow-hidden bg-[#F8F5ED] dark:bg-[#111715]">
                <div className="aspect-[16/9] bg-[#164B43] overflow-hidden">
                  <img
                    src="/images/vivora_og_thumbnail.jpg"
                    alt={c.thumbTitle}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{c.thumbTitle}</p>
                    <p className="text-[10px] text-[#6F7D79]">{c.thumbDesc}</p>
                  </div>
                  <a
                    href="/images/vivora_og_thumbnail.jpg"
                    download="vivora-og-thumbnail.jpg"
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#164B43] text-[#F8F5ED] text-[11px] font-semibold"
                  >
                    <Download className="w-3 h-3" />
                    JPG
                  </a>
                </div>
              </div>

              {/* Avatar */}
              <div className="rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 p-3 bg-[#F8F5ED] dark:bg-[#111715] space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/vivora_brand_avatar.jpg"
                    alt={c.avatarTitle}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover border border-[#D8B784]/50 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{c.avatarTitle}</p>
                    <p className="text-[10px] text-[#6F7D79] mt-0.5">{c.avatarDesc}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <a href="/images/vivora_brand_avatar.jpg" download="vivora-avatar.jpg" className="px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] text-[11px] font-semibold">JPG 1024</a>
                  <a href="/pwa-512x512.png" download="vivora-icon-512.png" className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-semibold">PNG 512</a>
                  <a href="/apple-touch-icon.png" download="vivora-apple-touch-180.png" className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-semibold">iOS 180</a>
                </div>
              </div>

              {/* Favicon */}
              <div className="rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 p-3 bg-[#F8F5ED] dark:bg-[#111715] space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/vivora_favicon_mark.jpg"
                    alt={c.faviconTitle}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-[#D8B784]/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{c.faviconTitle}</p>
                    <p className="text-[10px] text-[#6F7D79] mt-0.5">{c.faviconDesc}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <a href="/favicon.svg" download="vivora-favicon.svg" className="px-2.5 py-1 rounded bg-[#164B43] text-[#F8F5ED] text-[11px] font-semibold">SVG</a>
                  <a href="/favicon.ico" download="vivora-favicon.ico" className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-semibold">ICO</a>
                  <a href="/favicon-32x32.png" download="vivora-favicon-32.png" className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-semibold">PNG 32</a>
                  <a href="/images/vivora_favicon_mark.jpg" download="vivora-favicon-1024.jpg" className="px-2.5 py-1 rounded border border-[#164B43]/30 text-[#164B43] dark:text-[#8EAEA0] text-[11px] font-semibold">JPG 1024</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
