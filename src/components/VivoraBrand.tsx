import React, { useState } from 'react';

interface VivoraLogoMarkProps {
  size?: number;
  className?: string;
}

export const VivoraLogoMark: React.FC<VivoraLogoMarkProps> = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 rounded-md ${className}`}
  >
    <rect width="64" height="64" rx="14" fill="#164B43" />
    <path d="M12 15H20L32 39L44 15H52L35.5 49H28.5L12 15Z" fill="#D8B784" />
    <path
      d="M32 14C26 22 25 27.5 25 30.5C25 34.6 28.1 38 32 38C35.9 38 39 34.6 39 30.5C39 27.5 38 22 32 14Z"
      fill="#F8F5ED"
    />
  </svg>
);

interface VivoraAvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  sizeClass?: string;
  className?: string;
}

export const VivoraAvatar: React.FC<VivoraAvatarProps> = ({
  src = '/images/vivora_brand_avatar.jpg',
  alt = 'VIVORA',
  initials,
  sizeClass = 'w-9 h-9',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} ${className} rounded-full bg-[#164B43] text-[#F8F5ED] border border-[#D8B784]/50 flex items-center justify-center text-xs font-semibold shrink-0`}
      >
        {initials || 'V'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} ${className} rounded-full object-cover border border-[#D8B784]/40 shrink-0 bg-[#164B43]`}
      loading="lazy"
    />
  );
};
