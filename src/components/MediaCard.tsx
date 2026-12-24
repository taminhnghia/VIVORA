import React, { useState } from 'react';

interface MediaCardProps {
  src?: string;
  alt: string;
  title: string;
  className?: string;
  aspectClass?: string;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  src,
  alt,
  title,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} ${className} relative overflow-hidden bg-[#EFEBE1] dark:bg-[#202A27] flex flex-col items-center justify-center p-6 text-center`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-60 text-[#164B43] dark:text-[#8EAEA0]"
        >
          <path d="M16 14L32 50L48 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 14L32 32L40 14" stroke="#D8B784" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-display text-lg text-[#222D2A] dark:text-[#EDEAE2] line-clamp-2 max-w-[85%]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} ${className} relative overflow-hidden bg-[#EFEBE1] dark:bg-[#202A27]`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
        loading="lazy"
      />
    </div>
  );
};
