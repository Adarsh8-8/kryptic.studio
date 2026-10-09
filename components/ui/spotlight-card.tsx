'use client';

import React, { useRef, ReactNode } from 'react';

interface GlowCardProps {
  children?: ReactNode;
  className?: string;
  glowColor?: 'blue' | 'purple' | 'green' | 'red' | 'orange';
  size?: 'sm' | 'md' | 'lg';
  width?: string | number;
  height?: string | number;
  customSize?: boolean;
}

const glowColorMap = {
  blue: { base: 220, spread: 200 },
  purple: { base: 280, spread: 300 },
  green: { base: 120, spread: 200 },
  red: { base: 0, spread: 200 },
  orange: { base: 30, spread: 200 },
};

const sizeMap = {
  sm: 'w-48 h-64',
  md: 'w-64 h-80',
  lg: 'w-80 h-96',
};

const glowCss = `
  .glow-card {
    --glow-on: 0;
  }
  .glow-card::before,
  .glow-card::after {
    pointer-events: none;
    content: "";
    position: absolute;
    inset: calc(var(--border-size) * -1);
    border: var(--border-size) solid transparent;
    border-radius: calc(var(--radius) * 1px);
    background-attachment: scroll;
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 100%;
    mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
    mask-clip: padding-box, border-box;
    mask-composite: intersect;
    -webkit-mask: linear-gradient(transparent, transparent), linear-gradient(white, white);
    -webkit-mask-clip: padding-box, border-box;
    -webkit-mask-composite: xor;
    opacity: var(--glow-on, 0);
    transition: opacity 300ms ease;
  }
  .glow-card::before {
    background-image: radial-gradient(
      calc(var(--spotlight-size) * 0.75) calc(var(--spotlight-size) * 0.75) at
      calc(var(--x, -999) * 1px) calc(var(--y, -999) * 1px),
      hsl(var(--hue, 280) 100% 50% / 1), transparent 100%
    );
    filter: brightness(2);
  }
  .glow-card::after {
    background-image: radial-gradient(
      calc(var(--spotlight-size) * 0.5) calc(var(--spotlight-size) * 0.5) at
      calc(var(--x, -999) * 1px) calc(var(--y, -999) * 1px),
      hsl(0 100% 100% / 1), transparent 100%
    );
  }
  .glow-card > .glow-card-outer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    border-radius: calc(var(--radius) * 1px);
    background: radial-gradient(
      var(--spotlight-size) var(--spotlight-size) at
      calc(var(--x, -999) * 1px) calc(var(--y, -999) * 1px),
      hsl(var(--hue, 280) 100% 70% / 0.12), transparent
    );
    opacity: var(--glow-on, 0);
    transition: opacity 300ms ease;
  }
  @media (prefers-reduced-motion: reduce) {
    .glow-card::before,
    .glow-card::after,
    .glow-card > .glow-card-outer {
      transition: none;
    }
  }
`;

const GlowCard: React.FC<GlowCardProps> = ({
  children,
  className = '',
  glowColor = 'blue',
  size = 'md',
  width,
  height,
  customSize = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const { base, spread } = glowColorMap[glowColor];

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty('--x', x.toFixed(1));
    el.style.setProperty('--y', y.toFixed(1));
    el.style.setProperty('--xp', (r.width ? x / r.width : 0).toFixed(3));
    el.style.setProperty('--glow-on', '1');
  };

  const onEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty('--x', x.toFixed(1));
    el.style.setProperty('--y', y.toFixed(1));
    el.style.setProperty('--xp', (r.width ? x / r.width : 0).toFixed(3));
    el.style.setProperty('--glow-on', '1');
  };

  const onLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--glow-on', '0');
  };

  const style = {
    '--base': base,
    '--spread': spread,
    '--radius': '14',
    '--border': '3',
    '--backdrop': 'hsl(0 0% 60% / 0.12)',
    '--backup-border': 'var(--backdrop)',
    '--size': '200',
    '--border-size': 'calc(var(--border, 2) * 1px)',
    '--spotlight-size': 'calc(var(--size, 150) * 1px)',
    '--hue': 'calc(var(--base) + (var(--xp, 0) * var(--spread, 0)))',
    '--x': -999,
    '--y': -999,
    '--xp': 0,
    '--glow-on': 0,
    backgroundColor: 'var(--backdrop, transparent)',
    border: 'var(--border-size) solid var(--backup-border)',
    position: 'relative',
    touchAction: 'pan-y',
    ...(width !== undefined && { width: typeof width === 'number' ? `${width}px` : width }),
    ...(height !== undefined && { height: typeof height === 'number' ? `${height}px` : height }),
  } as React.CSSProperties & Record<string, string | number>;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: glowCss }} />
      <div
        ref={cardRef}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        style={style}
        className={`glow-card ${customSize ? '' : sizeMap[size]} ${!customSize ? 'aspect-[3/4]' : ''} rounded-2xl relative grid grid-rows-[1fr_auto] shadow-[0_1rem_2rem_-1rem_black] p-4 gap-4 backdrop-blur-[5px] ${className}`}
      >
        <div className="glow-card-outer" aria-hidden="true" />
        {children}
      </div>
    </>
  );
};

export { GlowCard };
