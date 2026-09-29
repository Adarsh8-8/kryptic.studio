'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'editorial';
  className?: string;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  ariaLabel,
}) => {
  const buttonRef = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!buttonRef.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = buttonRef.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) * 0.22;
    const y = (clientY - (top + height / 2)) * 0.22;
    setPosition({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setPosition({ x: 0, y: 0 });
  };

  const baseStyles: React.CSSProperties = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '1.05rem 2.2rem',
    borderRadius: '1px', // Razor-sharp editorial edge
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
    transition:
      'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), background-color 300ms ease, border-color 300ms ease, color 300ms ease, box-shadow 300ms ease',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      backgroundColor: isHovered ? '#ffffff' : 'var(--text-primary)',
      color: '#060608',
      border: '1px solid var(--text-primary)',
      boxShadow: isHovered ? '0 12px 30px rgba(255, 255, 255, 0.15)' : 'none',
    },
    secondary: {
      backgroundColor: isHovered ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)',
      color: 'var(--text-primary)',
      border: `1px solid ${isHovered ? 'var(--border-strong)' : 'var(--border-light)'}`,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: isHovered ? 'var(--text-primary)' : 'var(--text-secondary)',
      border: '1px solid transparent',
    },
    editorial: {
      backgroundColor: 'transparent',
      color: 'var(--text-primary)',
      borderBottom: `1px solid ${isHovered ? 'var(--accent-light)' : 'var(--border-strong)'}`,
      padding: '0.5rem 0',
      borderRadius: '0',
    },
  };

  const mergedStyles = {
    ...baseStyles,
    ...variantStyles[variant],
  };

  const content = (
    <>
      <span>{children}</span>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          transform: isHovered ? 'translateX(4px)' : 'none',
          transition: 'transform 200ms ease',
          fontFamily: 'sans-serif',
        }}
      >
        &rarr;
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        ref={buttonRef as React.RefObject<HTMLAnchorElement>}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={mergedStyles}
        className={`magnetic-btn magnetic-btn-${variant} ${className}`}
        aria-label={ariaLabel}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={buttonRef as React.RefObject<HTMLButtonElement>}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={mergedStyles}
      className={`magnetic-btn magnetic-btn-${variant} ${className}`}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  );
};
