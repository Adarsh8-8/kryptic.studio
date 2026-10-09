'use client';

import React from 'react';
import Image from 'next/image';

interface BrandShowcaseItem {
  id: string;
  name: string;
  category: string;
  isStudy?: boolean;
  logo: React.ReactNode;
}

// TOP ROW ITEMS (Moving continuously LEFT → RIGHT)
const ROW_ONE_ITEMS: BrandShowcaseItem[] = [
  {
    id: 'porsche',
    name: 'PORSCHE',
    category: 'AUTOMOTIVE CAMPAIGN',
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Porsche Crest">
        <path d="M12 2L4 5v6.5C4 16.5 7.5 21 12 22c4.5-1 8-5.5 8-10.5V5l-8-3zm0 2.2l5.8 2.2v4.8c0 3.8-2.6 7.4-5.8 8.4-3.2-1-5.8-4.6-5.8-8.4V6.4L12 4.2zm-1 3.8v2h2v-2h-2zm-2.5 3h7v1.5h-7V11zm.5 2.5h6v1.5h-6v-1.5zm1 2.5h4v1.5h-4V16z" />
      </svg>
    ),
  },
  {
    id: 'sony',
    name: 'SONY CINEMA',
    category: 'OPTICAL & SENSOR CAPTURE',
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Sony Cinema Alpha">
        <path d="M12 2L4.5 20h3.8l1.6-4.2h4.2l1.6 4.2h3.8L12 2zm0 5.8l1.4 3.8h-2.8L12 7.8z" />
      </svg>
    ),
  },
  {
    id: 'kryptic-studio',
    name: 'KRYPTIC.STUDIO',
    category: 'CREATIVE DIRECTION & FILM',
    logo: (
      <Image
        src="/images/hero/kryptic_chrome_emblem.png"
        alt="Kryptic Studio Monogram"
        width={18}
        height={26}
        style={{ height: '24px', width: 'auto', objectFit: 'contain' }}
      />
    ),
  },
  {
    id: 'vogue',
    name: 'VOGUE',
    category: 'EDITORIAL FASHION DIRECTION',
    logo: (
      <svg width="28" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Vogue Editorial">
        <path d="M2.5 3h4.2l5.3 14.5L17.3 3h4.2L13.8 21h-3.6L2.5 3zm8.5 7h2v5h-2v-5z" />
      </svg>
    ),
  },
  {
    id: 'arri',
    name: 'ARRI CINEMA',
    category: 'ANAMORPHIC LARGE FORMAT',
    logo: (
      <svg width="28" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-label="ARRI Cinema">
        <circle cx="8" cy="12" r="5.5" />
        <circle cx="16" cy="12" r="5.5" />
      </svg>
    ),
  },
  {
    id: 'monolith-study',
    name: 'MONOLITH HARDWARE',
    category: 'STUDIO SHOWCASE 01',
    isStudy: true,
    logo: (
      <svg width="24" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-label="Monolith Hardware Study">
        <polygon points="12 2 2 8 12 14 22 8 12 2" />
        <polygon points="2 8 2 16 12 22 12 14 2 8" />
        <polygon points="22 8 22 16 12 22 12 14 22 8" />
      </svg>
    ),
  },
  {
    id: 'leica',
    name: 'LEICA CAMERA',
    category: 'PRIME OPTICAL PRODUCTION',
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Leica Camera">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4.5" />
        <line x1="12" y1="3" x2="12" y2="7.5" />
        <line x1="12" y1="16.5" x2="12" y2="21" />
        <line x1="3" y1="12" x2="7.5" y2="12" />
        <line x1="16.5" y1="12" x2="21" y2="12" />
      </svg>
    ),
  },
];

// BOTTOM ROW ITEMS (Moving continuously RIGHT → LEFT)
const ROW_TWO_ITEMS: BrandShowcaseItem[] = [
  {
    id: 'apple',
    name: 'APPLE',
    category: 'SPATIAL & INTERACTIVE',
    logo: (
      <svg width="22" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Apple">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.42c.6-0.73 1.01-1.75.9-2.77-.88.04-1.94.59-2.57 1.32-.55.64-.99 1.68-.86 2.68.98.08 1.93-.5 2.53-1.23z" />
      </svg>
    ),
  },
  {
    id: 'red-cinema',
    name: 'RED DIGITAL CINEMA',
    category: 'HIGH-RESOLUTION 8K CAPTURE',
    logo: (
      <svg width="24" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="RED Digital Cinema">
        <path d="M4 3h7c4 0 7 2.5 7 6.5 0 2.8-1.6 5-4.2 6L18 21h-4.5l-3.8-5H7.5V21H4V3zm3.5 3v5h3.2c2.2 0 3.8-1 3.8-2.5s-1.6-2.5-3.8-2.5H7.5z" />
      </svg>
    ),
  },
  {
    id: 'bmw',
    name: 'BMW',
    category: 'COMMERCIAL FILM DIRECTION',
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-label="BMW">
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 4.5v15M4.5 12h15" />
        <path d="M12 4.5 A7.5 7.5 0 0 1 19.5 12 L12 12 Z" fill="currentColor" opacity="0.35" />
        <path d="M4.5 12 A7.5 7.5 0 0 1 12 19.5 L12 12 Z" fill="currentColor" opacity="0.35" />
      </svg>
    ),
  },
  {
    id: 'aerodynamics-study',
    name: 'AERODYNAMICS CGI',
    category: 'STUDIO SHOWCASE 02',
    isStudy: true,
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-label="Aerodynamics CGI Study">
        <path d="M3 8c4-3 9-3 14-1 2 .8 4 2.5 4 4.5s-2 3.7-4 4.5c-5 2-10 2-14-1" />
        <path d="M6 12c3-1.5 7-1.5 11 0" />
      </svg>
    ),
  },
  {
    id: 'balenciaga',
    name: 'BALENCIAGA',
    category: 'HAUTE COUTURE DIRECTION',
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Balenciaga Double B">
        <path d="M4 4h7c2.5 0 4.5 1.5 4.5 3.8 0 1.5-.9 2.8-2.2 3.4 1.8.6 3.2 2 3.2 4 0 2.6-2.2 4.8-5 4.8H4V4zm3.5 3v3.5h3.2c1 0 1.8-.7 1.8-1.7s-.8-1.8-1.8-1.8H7.5zm0 6.5V17h3.5c1.2 0 2.2-.8 2.2-2s-1-2-2.2-2H7.5z" />
      </svg>
    ),
  },
  {
    id: 'kryptic-labs',
    name: 'KRYPTIC LABS',
    category: 'NEURAL CGI & R&D',
    logo: (
      <Image
        src="/images/hero/kryptic_chrome_emblem.png"
        alt="Kryptic Labs Monogram"
        width={18}
        height={26}
        style={{ height: '24px', width: 'auto', objectFit: 'contain' }}
      />
    ),
  },
  {
    id: 'nike',
    name: 'NIKE',
    category: 'CULTURE & MOTION DIRECTION',
    logo: (
      <svg width="28" height="26" viewBox="0 0 24 24" fill="currentColor" aria-label="Nike Swoosh">
        <path d="M21.7 6.4c-.6.3-5.2 2.8-10.4 5.9-3.7 2.2-6.5 4.2-7.5 5.5-.9 1.1-.9 2-.2 2.6.8.6 2.2.3 3.9-.7 2.2-1.3 11-8.5 14.2-13.3z" />
      </svg>
    ),
  },
  {
    id: 'waveform-study',
    name: 'WAVEFORM ACOUSTICS',
    category: 'STUDIO SHOWCASE 03',
    isStudy: true,
    logo: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-label="Waveform Study">
        <line x1="4" y1="12" x2="4" y2="12.01" />
        <line x1="8" y1="8" x2="8" y2="16" />
        <line x1="12" y1="4" x2="12" y2="20" />
        <line x1="16" y1="7" x2="16" y2="17" />
        <line x1="20" y1="11" x2="20" y2="13" />
      </svg>
    ),
  },
];

export const BrandsMotionStrip: React.FC = () => {
  // Render 3 identical sets to ensure a 100% seamless, mathematically perfect infinite loop
  const rowOneTrack = [...ROW_ONE_ITEMS, ...ROW_ONE_ITEMS, ...ROW_ONE_ITEMS];
  const rowTwoTrack = [...ROW_TWO_ITEMS, ...ROW_TWO_ITEMS, ...ROW_TWO_ITEMS];

  return (
    <section
      aria-label="Creative Ecosystem & Studio Showcase"
      style={{
        position: 'relative',
        width: '100%',
        padding: 'clamp(3.5rem, 6vw, 5.5rem) 0',
        backgroundColor: '#050308',
        overflow: 'hidden',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Deep Black & Restrained Violet Atmospheric Glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(147, 51, 234, 0.09) 0%, rgba(88, 28, 135, 0.03) 50%, transparent 80%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header Micro-Descriptor */}
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto clamp(2rem, 3.5vw, 3rem)',
          padding: '0 2rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(192, 132, 252, 0.9)',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#c084fc', boxShadow: '0 0 8px #c084fc' }} />
          <span>CREATIVE ECOSYSTEM &bull; PRODUCTION STANDARDS</span>
        </div>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.62rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(255, 255, 255, 0.45)',
          }}
        >
          MOTION &bull; CGI &bull; BRAND ARCHITECTURE &bull; COMMERCIAL FILM
        </div>
      </div>

      {/* Dual Opposite Marquee Container with Subtle Left/Right Fade Masks */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(1.5rem, 2.8vw, 2.4rem)',
          maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        }}
      >
        {/* ROW 1: Continuous LEFT → RIGHT Movement */}
        <div className="marquee-track track-left-to-right">
          {rowOneTrack.map((item, idx) => (
            <div
              key={`r1-${item.id}-${idx}`}
              className="brand-item-wrapper"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'clamp(2rem, 3.5vw, 3.8rem)',
              }}
            >
              <div
                className="brand-entry"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.4rem 0',
                  cursor: 'default',
                  transition: 'all 240ms ease',
                }}
              >
                {/* Brand Logo / Icon */}
                <span
                  className="brand-logo"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    color: item.isStudy ? '#c084fc' : 'rgba(255, 255, 255, 0.85)',
                    transition: 'all 240ms ease',
                    flexShrink: 0,
                  }}
                >
                  {item.logo}
                </span>

                {/* Brand Typography & Category */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <span
                    className="brand-name"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: 'clamp(0.9rem, 1.1vw, 1.05rem)',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'rgba(255, 255, 255, 0.82)',
                      transition: 'all 240ms ease',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.name}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.58rem',
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: item.isStudy ? 'rgba(192, 132, 252, 0.8)' : 'rgba(255, 255, 255, 0.4)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.category}
                  </span>
                </div>
              </div>

              {/* Subtle Refined Vertical Separator */}
              <span
                style={{
                  width: '1px',
                  height: '24px',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  flexShrink: 0,
                }}
              />
            </div>
          ))}
        </div>

        {/* ROW 2: Continuous RIGHT → LEFT Movement (Opposite Direction) */}
        <div className="marquee-track track-right-to-left">
          {rowTwoTrack.map((item, idx) => (
            <div
              key={`r2-${item.id}-${idx}`}
              className="brand-item-wrapper"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'clamp(2rem, 3.5vw, 3.8rem)',
              }}
            >
              <div
                className="brand-entry"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.4rem 0',
                  cursor: 'default',
                  transition: 'all 240ms ease',
                }}
              >
                {/* Brand Logo / Icon */}
                <span
                  className="brand-logo"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    color: item.isStudy ? '#c084fc' : 'rgba(255, 255, 255, 0.85)',
                    transition: 'all 240ms ease',
                    flexShrink: 0,
                  }}
                >
                  {item.logo}
                </span>

                {/* Brand Typography & Category */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <span
                    className="brand-name"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: 'clamp(0.9rem, 1.1vw, 1.05rem)',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'rgba(255, 255, 255, 0.82)',
                      transition: 'all 240ms ease',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.name}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.58rem',
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: item.isStudy ? 'rgba(192, 132, 252, 0.8)' : 'rgba(255, 255, 255, 0.4)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.category}
                  </span>
                </div>
              </div>

              {/* Subtle Refined Vertical Separator */}
              <span
                style={{
                  width: '1px',
                  height: '24px',
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  flexShrink: 0,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .marquee-track {
          display: flex;
          align-items: center;
          gap: clamp(2rem, 3.5vw, 3.8rem);
          width: max-content;
          will-change: transform;
        }

        /* Top Row: Moves continuously LEFT -> RIGHT */
        .track-left-to-right {
          animation: marqueeLeftToRight 42s linear infinite;
        }

        /* Bottom Row: Moves continuously RIGHT -> LEFT (Opposite direction, identical speed) */
        .track-right-to-left {
          animation: marqueeRightToLeft 42s linear infinite;
        }

        .marquee-track:hover {
          animation-play-state: paused;
        }

        .brand-entry:hover .brand-logo {
          color: #ffffff !important;
          transform: scale(1.08);
          filter: drop-shadow(0 0 12px rgba(192, 132, 252, 0.6));
        }

        .brand-entry:hover .brand-name {
          color: #ffffff !important;
          letter-spacing: 0.1em !important;
          text-shadow: 0 0 14px rgba(192, 132, 252, 0.45);
        }

        /* Keyframes for LEFT -> RIGHT: translating from -33.333% towards 0% */
        @keyframes marqueeLeftToRight {
          0% {
            transform: translate3d(-33.333333%, 0, 0);
          }
          100% {
            transform: translate3d(0%, 0, 0);
          }
        }

        /* Keyframes for RIGHT -> LEFT: translating from 0% towards -33.333% */
        @keyframes marqueeRightToLeft {
          0% {
            transform: translate3d(0%, 0, 0);
          }
          100% {
            transform: translate3d(-33.333333%, 0, 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .track-left-to-right,
          .track-right-to-left {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
};
