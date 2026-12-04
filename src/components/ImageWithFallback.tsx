import { useState } from 'react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function ImageWithFallback({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'MAGGO OPTICS',
  loading = 'lazy',
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#F4F0E8] via-[#EAE3D5] to-[#D9D0C3] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <svg
          width="68"
          height="24"
          viewBox="0 0 68 24"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#85817B]"
        >
          <circle cx="17" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="51" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.25" />
          <path d="M26.5 11C29.5 9.2 38.5 9.2 41.5 11" stroke="currentColor" strokeWidth="1.25" />
          <path d="M2 10L7.5 11" stroke="currentColor" strokeWidth="1.25" />
          <path d="M60.5 11L66 10" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <span className="font-editorial text-sm tracking-[0.18em] text-[#191919] uppercase">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
