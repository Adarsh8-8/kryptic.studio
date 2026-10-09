'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { gsap } from '@/lib/gsap';

interface PlaceholderSlot {
  id: string;
  number: string;
  type: 'arc-sweep' | 'diagonal-slice-1' | 'crescent-arc' | 'diagonal-slice-2';
}

const PLACEHOLDER_SLOTS: PlaceholderSlot[] = [
  { id: 'prod-01', number: '01', type: 'arc-sweep' },
  { id: 'prod-02', number: '02', type: 'diagonal-slice-1' },
  { id: 'prod-03', number: '03', type: 'crescent-arc' },
  { id: 'prod-04', number: '04', type: 'diagonal-slice-2' },
];

export const Work: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const cards = sectionRef.current.querySelectorAll<HTMLElement>('.production-banner-card');
    if (cards.length > 0) {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          {
            opacity: 0,
            y: 25,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: index * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });
    }
  }, []);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="scroll-mt-28 relative w-full overflow-hidden"
      style={{
        scrollMarginTop: '7rem',
        padding: 'clamp(3.5rem, 5.5vh, 4.75rem) 0',
        backgroundColor: 'var(--bg-primary, #050308)',
        position: 'relative',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      {/* Ambient Dark Atmospheric Side Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 40% 30% at 5% 50%, rgba(147, 51, 234, 0.06) 0%, transparent 70%),
            radial-gradient(ellipse 40% 30% at 95% 50%, rgba(168, 85, 247, 0.06) 0%, transparent 70%)
          `,
        }}
      />

      <div
        className="relative z-10 max-w-[1400px] mx-auto px-5 md:px-8"
        style={{
          maxWidth: '1400px',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingLeft: 'clamp(1.25rem, 3.5vw, 2.5rem)',
          paddingRight: 'clamp(1.25rem, 3.5vw, 2.5rem)',
        }}
      >
        {/* Section Header Row */}
        <div>
          {/* Eyebrow */}
          <div
            className="flex items-center gap-2"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              marginBottom: '0.75rem',
            }}
          >
            <span
              style={{
                width: '5px',
                height: '5px',
                backgroundColor: 'var(--accent-light, #c084fc)',
                borderRadius: '1px',
                boxShadow: '0 0 8px rgba(168, 85, 247, 0.8)',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                fontSize: 'clamp(0.72rem, 0.95vw, 0.8rem)',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: 'var(--accent-light, #c084fc)',
                fontWeight: 700,
              }}
            >
              [ 04 ] SELECTED WORKS
            </span>
          </div>

          {/* Heading + Hairline + View All CTA Row */}
          <div
            className="header-flex-row flex items-center justify-between"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              width: '100%',
            }}
          >
            {/* Heading */}
            <h2
              className="text-4xl md:text-5xl font-extrabold tracking-tight"
              style={{
                fontFamily: 'var(--font-display, "Syne", sans-serif)',
                fontSize: 'clamp(2rem, 3.6vw, 3.15rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                lineHeight: 1.05,
                margin: 0,
                whiteSpace: 'nowrap',
              }}
            >
              <span style={{ color: '#ffffff' }}>Recent </span>
              <span
                style={{
                  background:
                    'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 75%, #7e22ce 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'inline-block',
                }}
              >
                Productions
              </span>
            </h2>

            {/* Connecting Hairline */}
            <div
              className="header-hairline flex-1 hidden md:block"
              style={{
                height: '1px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                margin: '0 1.5rem',
              }}
            />

            {/* Right Side: View All Action */}
            <a
              href="#contact"
              onClick={(e) => handleSmoothScroll(e, '#contact')}
              className="view-all-link flex items-center gap-3 transition-colors duration-200"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.85rem',
                textDecoration: 'none',
                color: 'rgba(255, 255, 255, 0.6)',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                  fontSize: '0.74rem',
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  transition: 'color 200ms ease',
                }}
              >
                VIEW ALL
              </span>

              <div
                className="view-all-circle-btn flex items-center justify-center rounded-full transition-all duration-200"
                style={{
                  width: '40px',
                  height: '40px',
                  minWidth: '40px',
                  minHeight: '40px',
                  borderRadius: '50%',
                  border: '1px solid rgba(168, 85, 247, 0.65)',
                  backgroundColor: 'transparent',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 200ms ease',
                }}
              >
                <ArrowRight
                  size={18}
                  className="transition-transform duration-200 view-all-icon"
                />
              </div>
            </a>
          </div>

          {/* Subtitle */}
          <p
            className="text-sm md:text-base mt-2"
            style={{
              fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
              fontSize: 'clamp(0.88rem, 1.05vw, 0.98rem)',
              color: 'rgba(255, 255, 255, 0.58)',
              marginTop: '0.45rem',
              marginBottom: 0,
              lineHeight: 1.5,
            }}
          >
            A glimpse into our latest cinematic explorations.
          </p>
        </div>

        {/* Compact 2x2 Grid of 4 Cinematic Media Placeholders */}
        <div
          className="productions-grid mt-7 md:mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5"
          style={{
            marginTop: 'clamp(1.75rem, 3.2vh, 2.35rem)',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '1.25rem',
          }}
        >
          {PLACEHOLDER_SLOTS.map((slot) => (
            <div
              key={slot.id}
              className="production-banner-card group relative w-full rounded-2xl overflow-hidden cursor-pointer"
              style={{
                position: 'relative',
                borderRadius: '14px',
                overflow: 'hidden',
                backgroundColor: '#08060d',
                border: '1px solid rgba(168, 85, 247, 0.22)',
                boxShadow:
                  '0 14px 34px -10px rgba(0, 0, 0, 0.9), inset 0 0 25px rgba(147, 51, 234, 0.05)',
                aspectRatio: '16 / 7.8',
                transition:
                  'transform 300ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease, box-shadow 300ms ease',
              }}
            >
              {/* RESERVED MEDIA CONTAINER:
                  Ready for future real images or videos with object-fit: cover
              */}
              <div
                className="banner-media-slot absolute inset-0 w-full h-full overflow-hidden transition-transform duration-400 ease-out group-hover:scale-[1.015]"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                }}
              >
                {/* Abstract Minimalist Cinematic Treatment Background (Slot-specific) */}
                {slot.type === 'arc-sweep' && (
                  <div
                    className="w-full h-full relative"
                    style={{
                      width: '100%',
                      height: '100%',
                      background: `
                        radial-gradient(ellipse 75% 75% at 85% 90%, rgba(147, 51, 234, 0.24) 0%, rgba(168, 85, 247, 0.08) 45%, transparent 75%),
                        radial-gradient(circle at 10% 20%, rgba(12, 8, 20, 0.9) 0%, #08060d 100%)
                      `,
                    }}
                  >
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 600 300"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M 120 300 C 260 270 410 190 490 0"
                        stroke="url(#arc-grad-1)"
                        strokeWidth="1.5"
                      />
                      <defs>
                        <linearGradient
                          id="arc-grad-1"
                          x1="120"
                          y1="300"
                          x2="490"
                          y2="0"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#7e22ce" stopOpacity="0.1" />
                          <stop offset="0.5" stopColor="#c084fc" stopOpacity="0.85" />
                          <stop offset="1" stopColor="#e9d5ff" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                )}

                {slot.type === 'diagonal-slice-1' && (
                  <div
                    className="w-full h-full relative"
                    style={{
                      width: '100%',
                      height: '100%',
                      background: `
                        linear-gradient(142deg, transparent 40%, rgba(147, 51, 234, 0.18) 65%, rgba(168, 85, 247, 0.28) 90%, rgba(192, 132, 252, 0.1) 100%),
                        radial-gradient(circle at 50% 50%, #0a0711 0%, #07050c 100%)
                      `,
                    }}
                  >
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 600 300"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <line
                        x1="80"
                        y1="0"
                        x2="590"
                        y2="300"
                        stroke="url(#diag-grad-1)"
                        strokeWidth="1.5"
                      />
                      <defs>
                        <linearGradient
                          id="diag-grad-1"
                          x1="80"
                          y1="0"
                          x2="590"
                          y2="300"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#e9d5ff" stopOpacity="0.9" />
                          <stop offset="0.4" stopColor="#c084fc" stopOpacity="0.75" />
                          <stop offset="1" stopColor="#7e22ce" stopOpacity="0.1" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                )}

                {slot.type === 'crescent-arc' && (
                  <div
                    className="w-full h-full relative"
                    style={{
                      width: '100%',
                      height: '100%',
                      background: `
                        radial-gradient(circle at 80% 50%, rgba(147, 51, 234, 0.22) 0%, rgba(168, 85, 247, 0.06) 50%, transparent 75%),
                        radial-gradient(circle at 50% 50%, #0a0711 0%, #07050c 100%)
                      `,
                    }}
                  >
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 600 300"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M 450 0 C 380 90 380 210 450 300"
                        stroke="url(#crescent-grad)"
                        strokeWidth="1.6"
                      />
                      <defs>
                        <linearGradient
                          id="crescent-grad"
                          x1="380"
                          y1="150"
                          x2="450"
                          y2="150"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#e9d5ff" stopOpacity="0.9" />
                          <stop offset="0.6" stopColor="#a855f7" stopOpacity="0.75" />
                          <stop offset="1" stopColor="#7e22ce" stopOpacity="0.1" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                )}

                {slot.type === 'diagonal-slice-2' && (
                  <div
                    className="w-full h-full relative"
                    style={{
                      width: '100%',
                      height: '100%',
                      background: `
                        linear-gradient(28deg, transparent 48%, rgba(147, 51, 234, 0.16) 78%, rgba(168, 85, 247, 0.08) 100%),
                        radial-gradient(circle at 50% 50%, #0a0711 0%, #07050c 100%)
                      `,
                    }}
                  >
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 600 300"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <line
                        x1="0"
                        y1="180"
                        x2="560"
                        y2="300"
                        stroke="url(#diag-grad-2)"
                        strokeWidth="1.5"
                      />
                      <defs>
                        <linearGradient
                          id="diag-grad-2"
                          x1="0"
                          y1="180"
                          x2="560"
                          y2="300"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#7e22ce" stopOpacity="0.2" />
                          <stop offset="0.6" stopColor="#c084fc" stopOpacity="0.8" />
                          <stop offset="1" stopColor="#e9d5ff" stopOpacity="0.3" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                )}
              </div>

              {/* HUD / CAMERA EDITORIAL OVERLAY MARKINGS */}
              <div
                className="hud-markings-overlay absolute inset-0 pointer-events-none z-10 p-3 md:p-4"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  zIndex: 10,
                  padding: '1rem',
                }}
              >
                {/* 1. Corner Brackets (In all 4 corners) */}
                {/* Top-Left Bracket */}
                <div
                  className="hud-bracket hud-top-left"
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    width: '10px',
                    height: '10px',
                    borderTop: '1.5px solid rgba(192, 132, 252, 0.65)',
                    borderLeft: '1.5px solid rgba(192, 132, 252, 0.65)',
                  }}
                />
                {/* Top-Right Bracket */}
                <div
                  className="hud-bracket hud-top-right"
                  style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    width: '10px',
                    height: '10px',
                    borderTop: '1.5px solid rgba(192, 132, 252, 0.65)',
                    borderRight: '1.5px solid rgba(192, 132, 252, 0.65)',
                  }}
                />
                {/* Bottom-Left Bracket */}
                <div
                  className="hud-bracket hud-bottom-left"
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    width: '10px',
                    height: '10px',
                    borderBottom: '1.5px solid rgba(192, 132, 252, 0.65)',
                    borderLeft: '1.5px solid rgba(192, 132, 252, 0.65)',
                  }}
                />
                {/* Bottom-Right Bracket */}
                <div
                  className="hud-bracket hud-bottom-right"
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    width: '10px',
                    height: '10px',
                    borderBottom: '1.5px solid rgba(192, 132, 252, 0.65)',
                    borderRight: '1.5px solid rgba(192, 132, 252, 0.65)',
                  }}
                />

                {/* 2. Top-Left Index Number & Underline */}
                <div
                  style={{
                    position: 'absolute',
                    top: '22px',
                    left: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'rgba(255, 255, 255, 0.85)',
                      lineHeight: 1,
                      letterSpacing: '0.05em',
                    }}
                  >
                    {slot.number}
                  </span>
                  <span
                    style={{
                      width: '20px',
                      height: '1px',
                      backgroundColor: 'rgba(168, 85, 247, 0.55)',
                      marginTop: '4px',
                      display: 'block',
                    }}
                  />
                </div>

                {/* 3. Top-Right Tally Marks */}
                <div
                  style={{
                    position: 'absolute',
                    top: '22px',
                    right: '24px',
                    fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                    fontSize: '0.76rem',
                    letterSpacing: '0.15em',
                    color: 'rgba(168, 85, 247, 0.45)',
                    lineHeight: 1,
                  }}
                >
                  /////
                </div>

                {/* 4. Center Optical Reticle Crosshair */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    style={{ opacity: 0.4 }}
                  >
                    <line
                      x1="7"
                      y1="0"
                      x2="7"
                      y2="14"
                      stroke="rgba(192, 132, 252, 0.65)"
                      strokeWidth="1"
                    />
                    <line
                      x1="0"
                      y1="7"
                      x2="14"
                      y2="7"
                      stroke="rgba(192, 132, 252, 0.65)"
                      strokeWidth="1"
                    />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scoped CSS for Interactions and Responsiveness */}
      <style jsx>{`
        .production-banner-card:hover {
          transform: translateY(-3px);
          border-color: rgba(192, 132, 252, 0.55) !important;
          box-shadow: 0 20px 42px -10px rgba(0, 0, 0, 0.95),
                      0 0 25px rgba(168, 85, 247, 0.22) !important;
        }

        .view-all-link:hover {
          color: #ffffff !important;
        }

        .view-all-link:hover .view-all-circle-btn {
          background-color: rgba(168, 85, 247, 0.22) !important;
          border-color: #c084fc !important;
          box-shadow: 0 0 16px rgba(168, 85, 247, 0.45) !important;
        }

        .view-all-link:hover .view-all-icon {
          transform: translateX(3px);
        }

        @media (max-width: 768px) {
          .productions-grid {
            grid-template-columns: 1fr !important;
            gap: 1.25rem !important;
          }

          .production-banner-card {
            aspect-ratio: 16 / 9.5 !important;
          }

          .header-hairline {
            display: none !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .production-banner-card,
          .view-all-circle-btn,
          .view-all-icon {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};
