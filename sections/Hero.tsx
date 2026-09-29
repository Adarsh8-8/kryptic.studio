'use client';

import React, { useEffect, useRef } from 'react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { animateHeroEntrance } from '@/animations/hero';
import { HeroCanvas } from '@/components/canvas/HeroCanvas';

export const Hero: React.FC = () => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (heroRef.current) {
      animateHeroEntrance(heroRef.current);
    }
  }, []);

  const handleScrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const disciplines = [
    { num: '01', title: 'Cinematic Advertising' },
    { num: '02', title: 'AI-Powered Campaigns' },
    { num: '03', title: 'Product Launch Films' },
    { num: '04', title: 'CGI & Brand Visuals' },
    { num: '05', title: 'Spatial & Motion Systems' },
  ];

  return (
    <div
      ref={scrollContainerRef}
      id="hero-scroll-container"
      style={{
        position: 'relative',
        height: '400vh',
        width: '100%',
        backgroundColor: '#060608',
      }}
    >
      {/* Sticky Fullscreen Canvas: pinned across the 400vh travel */}
      <HeroCanvas scrollContainerRef={scrollContainerRef} totalFrames={100} />

      {/* Existing Hero UI: positioned over the initial 100vh of the 400vh section */}
      <section
        ref={heroRef}
        id="hero"
        style={{
          position: 'relative',
          zIndex: 2,
          minHeight: '100vh',
          marginTop: '-100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'calc(var(--header-height) + 2rem)',
          paddingBottom: '2.5rem',
          backgroundColor: 'transparent',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2, width: '100%' }}>
          {/* Top Editorial Bar */}
          <div
            data-hero-reveal
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              paddingBottom: '1.75rem',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: 'clamp(2.5rem, 5vw, 4.5rem)',
            }}
          >
            {/* Small Editorial Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.4rem 0.95rem',
                backgroundColor: 'rgba(157, 78, 221, 0.08)',
                border: '1px solid rgba(157, 78, 221, 0.22)',
                borderRadius: '2px',
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-light)',
                  boxShadow: '0 0 8px var(--accent-glow)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-light)',
                }}
              >
                AI-POWERED ADVERTISING STUDIO
              </span>
            </div>

            {/* Right Meta Tag */}
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <span>GLOBAL COMMISSIONS</span>
              <span style={{ color: 'var(--accent-muted)' }}>//</span>
              <span>WORLDWIDE</span>
            </div>
          </div>

          {/* Asymmetric Editorial Hero Content Grid */}
          <div
            className="hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: 'clamp(2rem, 4vw, 4rem)',
              alignItems: 'start',
              marginBottom: 'clamp(3rem, 6vw, 5.5rem)',
            }}
          >
            {/* Left Column: Headline, Narrative & CTA */}
            <div
              className="hero-left-col"
              style={{
                gridColumn: 'span 7',
              }}
            >
              <h1
                data-hero-reveal
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2.6rem, 5.2vw, 5.5rem)',
                  fontWeight: 800,
                  lineHeight: 1.02,
                  letterSpacing: '-0.035em',
                  color: 'var(--text-primary)',
                  marginBottom: '1.75rem',
                  maxWidth: '18ch',
                }}
              >
                Advertising Built for the Modern World.
              </h1>

              <p
                data-hero-reveal
                style={{
                  fontSize: 'clamp(1.05rem, 1.3vw, 1.35rem)',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                  maxWidth: '46ch',
                  marginBottom: '2.5rem',
                }}
              >
                Directing cinematic advertising, AI-powered campaigns, product films, CGI, and brand visuals for modern culture and forward-thinking industry leaders.
              </p>

              <div
                data-hero-reveal
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  flexWrap: 'wrap',
                }}
              >
                <MagneticButton onClick={handleScrollToContact} variant="primary">
                  Talk to Our Team
                </MagneticButton>

                <MagneticButton href="#experience" variant="secondary">
                  View Signature Reel
                </MagneticButton>
              </div>
            </div>

            {/* Right Column: Production Disciplines (Asymmetric Editorial Balance) */}
            <div
              className="hero-right-col"
              style={{
                gridColumn: '8 / span 5',
                paddingLeft: 'clamp(1rem, 2vw, 2.5rem)',
                borderLeft: '1px solid var(--border-subtle)',
              }}
            >
              <div
                data-hero-reveal
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-light)',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>{'//'}</span>
                <span>STUDIO CAPABILITIES</span>
              </div>

              <div data-hero-reveal style={{ display: 'flex', flexDirection: 'column' }}>
                {disciplines.map((d) => (
                  <div
                    key={d.num}
                    style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    padding: '0.85rem 0',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      letterSpacing: '-0.01em',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {d.title}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--accent)',
                    }}
                  >
                    {d.num}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monumental Oversized Typography Anchor: KRYPTIC.STUDIO */}
        <div
          data-hero-reveal
          className="hero-anchor-container"
          style={{
            width: '100%',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 'clamp(1.75rem, 3.5vw, 3rem)',
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                width: '100%',
                marginBottom: '0.75rem',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                [ BRAND SIGNATURE ]
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-light)',
                }}
              >
                MODERN ADVERTISING STUDIO
              </div>
            </div>

            <div
              className="brand-anchor-wrapper"
              style={{
                width: '100%',
                overflow: 'hidden',
                lineHeight: 0.88,
              }}
            >
              <span
                className="brand-anchor-typography"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 'clamp(2.6rem, 8.6vw, 10.8rem)',
                  lineHeight: 0.88,
                  letterSpacing: '-0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--text-primary)',
                  display: 'block',
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                }}
              >
                KRYPTIC<span style={{ color: 'var(--accent-light)', textShadow: '0 0 20px var(--accent-glow)' }}>.</span>STUDIO
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Coordinates & Live Status Bar */}
        <div
          data-hero-reveal
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingTop: '1.75rem',
            marginTop: 'clamp(1.5rem, 3vw, 2.5rem)',
            borderTop: '1px solid var(--border-subtle)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                boxShadow: '0 0 8px rgba(16, 185, 129, 0.4)',
                display: 'inline-block',
              }}
            />
            <span>STUDIO STATUS: ACTIVE FOR COMMISSIONS</span>
          </div>

          <a
            href="#experience"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              transition: 'color 200ms ease',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
            }}
          >
            <span>SCROLL TO ENTER REEL</span>
            <span aria-hidden="true">&darr;</span>
          </a>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 1024px) {
          .hero-left-col {
            grid-column: span 12 !important;
          }
          .hero-right-col {
            grid-column: span 12 !important;
            padding-left: 0 !important;
            border-left: none !important;
            border-top: 1px solid var(--border-subtle) !important;
            padding-top: 2rem !important;
          }
        }

        @media (max-width: 640px) {
          .brand-anchor-typography {
            font-size: clamp(2rem, 7.8vw, 3.2rem) !important;
            letter-spacing: -0.03em !important;
          }
        }
      `}</style>
    </section>
  </div>
  );
};
