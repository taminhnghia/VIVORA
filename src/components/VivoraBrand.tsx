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
    <path
      d="M13 18L32 49L51 18H42L32 35L22 18H13Z"
      fill="none"
      stroke="#D8B784"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M32 13C27 19 27 27 32 34C37 27 37 19 32 13Z"
      fill="none"
      stroke="#F8F5ED"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M32 18V39" stroke="#D8B784" strokeWidth="1.6" strokeLinecap="round" />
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
      onError={() => setFailed(true)}
      className={`${sizeClass} ${className} rounded-full object-cover border border-[#D8B784]/40 shrink-0 bg-[#164B43]`}
      loading="lazy"
    />
  );
};
