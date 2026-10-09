import React from 'react';
import Image from 'next/image';

interface KsLogoProps {
  size?: number;
  className?: string;
  variant?: 'chrome' | 'gold' | 'monochrome';
}

export const KsLogo: React.FC<KsLogoProps> = ({
  size = 48,
  className = '',
}) => {
  // Height is size, width maintains the authentic chrome emblem aspect ratio (204:314)
  const height = size;
  const width = Math.max(14, Math.round(size * (204 / 314)));

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        verticalAlign: 'middle',
        filter: 'drop-shadow(0 2px 10px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 14px rgba(192, 132, 252, 0.25))',
      }}
      aria-label="Kryptic Studio Monogram"
    >
      <Image
        src="/images/hero/kryptic_chrome_emblem.png"
        alt="Kryptic Studio Chrome Monogram"
        width={width}
        height={height}
        priority
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </span>
  );
};

