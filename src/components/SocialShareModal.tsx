import { Check, Copy, Mail, Share2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { SHARE_STRINGS } from '../i18n/shareStrings.ts';
import { QrMatrix } from './QrMatrix.tsx';
import { VivoraAvatar } from './VivoraBrand.tsx';

export type ShareEntityKind =
  | 'app'
  | 'service'
  | 'product'
  | 'article'
  | 'provider'
  | 'course'
  | 'event'
  | 'promotion';

export interface SharePayload {
  kind: ShareEntityKind;
  id?: string;
  title: string;
  description?: string;
  image?: string;
  url?: string;
}

export function buildShareUrl(payload: SharePayload): string {
  const base =
    typeof window !== 'undefined' && window.location.origin.startsWith('http')
      ? window.location.origin
      : 'https://vivora-asia.vercel.app';
  if (payload.url) {
    try {
      return new URL(payload.url, base).toString();
    } catch {
      return base;
    }
  }
  const url = new URL(base);
  if (payload.kind === 'service') {
    url.searchParams.set('view', 'explore');
    if (payload.id) url.searchParams.set('service', payload.id);
  } else if (payload.kind === 'product') {
    url.searchParams.set('view', 'shop');
    if (payload.id) url.searchParams.set('product', payload.id);
  } else if (payload.kind === 'article') {
    url.searchParams.set('view', 'home');
    if (payload.id) url.searchParams.set('article', payload.id);
  } else if (payload.kind === 'provider') {
    url.searchParams.set('view', 'explore');
    if (payload.id) url.searchParams.set('provider', payload.id);
  } else if (payload.kind === 'course') {
    url.searchParams.set('view', 'academy');
    if (payload.id) url.searchParams.set('course', payload.id);
  } else if (payload.kind === 'event') {
    url.searchParams.set('view', 'explore');
    if (payload.id) url.searchParams.set('event', payload.id);
  } else if (payload.kind === 'promotion') {
    url.searchParams.set('view', 'membership');
    if (payload.id) url.searchParams.set('promo', payload.id);
  }
  return url.toString();
}

export const ShareButton: React.FC<{
  payload: SharePayload;
  label?: string;
  compact?: boolean;
  className?: string;
}> = ({ payload, label, compact = true, className = '' }) => {
  const { locale, openShare } = useApp();
  const s = SHARE_STRINGS[locale];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openShare(payload);
      }}
      aria-label={label || `${s.share}: ${payload.title}`}
      title={label || s.share}
      className={`vivora-btn-press inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
        compact
          ? 'p-1.5 rounded-md border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 text-[#53615D] dark:text-[#B5C1BC] hover:text-[#164B43] dark:hover:text-[#8EAEA0] hover:border-[#164B43]/50 dark:hover:border-[#8EAEA0]/50 bg-[#FFFFFF]/90 dark:bg-[#18201E]/90'
          : 'px-3 py-1.5 rounded-md border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2] hover:border-[#164B43] dark:hover:border-[#8EAEA0]'
      } ${className}`}
    >
      <Share2 className="w-3.5 h-3.5 shrink-0" />
      {!compact && <span>{label || s.share}</span>}
    </button>
  );
};

export const SocialShareModal: React.FC = () => {
  const { locale, sharePayload, closeShare, pushToast } = useApp();
  const s = SHARE_STRINGS[locale];
  const [copied, setCopied] = useState(false);

  if (!sharePayload) return null;

  const shareUrl = buildShareUrl(sharePayload);
  const shareText = sharePayload.description
    ? `${sharePayload.title} — ${sharePayload.description}`
    : sharePayload.title;
  const thumbSrc = sharePayload.image || '/images/vivora_og_thumbnail.jpg';

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedTitle = encodeURIComponent(sharePayload.title);

  const channels = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      dot: 'bg-[#1877F2]',
    },
    {
      id: 'zalo',
      label: 'Zalo',
      href: `https://zalo.me/share?url=${encodedUrl}`,
      dot: 'bg-[#0068FF]',
    },
    {
      id: 'x',
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      dot: 'bg-[#222D2A] dark:bg-[#EDEAE2]',
    },
    {
      id: 'telegram',
      label: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      dot: 'bg-[#229ED9]',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      dot: 'bg-[#0A66C2]',
    },
    {
      id: 'email',
      label: 'Email',
      href: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`,
      dot: 'bg-[#164B43]',
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      pushToast(s.copied, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      pushToast(s.copied, 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: sharePayload.title,
          text: sharePayload.description || sharePayload.title,
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeShare();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={s.modalTitle}
    >
      <div className="vivora-modal w-full max-w-md bg-[#FFFFFF] dark:bg-[#18201E] border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#222D2A]/10 dark:border-[#EDEAE2]/10 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#222D2A] dark:text-[#EDEAE2]">
              {s.modalTitle}
            </h2>
            <p className="text-[11px] text-[#6F7D79]">{s.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeShare}
            aria-label={s.close}
            className="p-1.5 rounded-md hover:bg-[#EFEBE1] dark:hover:bg-[#202A27] cursor-pointer vivora-btn-press"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Rich Preview Thumbnail Card */}
          <div className="rounded-lg overflow-hidden border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#F8F5ED] dark:bg-[#202A27]">
            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEBE1] dark:bg-[#111715]">
              <img src={thumbSrc} alt={sharePayload.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-3 flex items-start gap-2.5">
              <VivoraAvatar sizeClass="w-8 h-8" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] uppercase tracking-[0.1em] font-semibold text-[#164B43] dark:text-[#8EAEA0]">
                  {s.kinds[sharePayload.kind]} · VIVORA
                </p>
                <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2] line-clamp-1 mt-0.5">
                  {sharePayload.title}
                </p>
                {sharePayload.description && (
                  <p className="text-[11px] text-[#53615D] dark:text-[#B5C1BC] line-clamp-2 mt-0.5">
                    {sharePayload.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Direct Social Links (safe target="_blank" anchors) */}
          <div className="grid grid-cols-3 gap-2">
            {channels.map((ch) => (
              <a
                key={ch.id}
                href={ch.href}
                target={ch.id === 'email' ? undefined : '_blank'}
                rel={ch.id === 'email' ? undefined : 'noopener noreferrer'}
                className="vivora-card-lift flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#222D2A]/12 dark:border-[#EDEAE2]/12 hover:border-[#164B43] dark:hover:border-[#8EAEA0] text-xs font-medium text-[#222D2A] dark:text-[#EDEAE2] bg-[#FFFFFF] dark:bg-[#111715]"
              >
                {ch.id === 'email' ? (
                  <Mail className="w-3.5 h-3.5 text-[#164B43] dark:text-[#8EAEA0]" />
                ) : (
                  <span className={`w-2 h-2 rounded-full ${ch.dot}`} />
                )}
                <span className="truncate">{ch.label}</span>
              </a>
            ))}
          </div>

          {/* Copy Link Row */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Share URL"
              className="flex-1 min-w-0 px-3 py-2 text-[11px] font-mono rounded-lg border border-[#222D2A]/15 dark:border-[#EDEAE2]/15 bg-[#F8F5ED] dark:bg-[#111715] text-[#53615D] dark:text-[#B5C1BC]"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="vivora-btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#164B43] text-[#F8F5ED] dark:bg-[#8EAEA0] dark:text-[#111715] text-xs font-semibold shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? s.copied : s.copyLink}</span>
            </button>
          </div>

          {/* Quick QR Share Block */}
          <div className="flex items-center gap-3 p-3 rounded-lg border border-[#222D2A]/10 dark:border-[#EDEAE2]/10 bg-[#F8F5ED] dark:bg-[#111715]">
            <QrMatrix token={sharePayload.id || sharePayload.kind} verifyUrl={shareUrl} size={76} />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#222D2A] dark:text-[#EDEAE2]">{s.qrLabel}</p>
              <p className="text-[11px] text-[#53615D] dark:text-[#B5C1BC] mt-0.5 leading-snug">{s.qrCaption}</p>
            </div>
          </div>

          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="vivora-btn-press w-full py-2 rounded-lg border border-[#164B43]/35 text-[#164B43] dark:border-[#8EAEA0]/35 dark:text-[#8EAEA0] text-xs font-semibold hover:border-[#164B43] dark:hover:border-[#8EAEA0] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{s.nativeShare}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
