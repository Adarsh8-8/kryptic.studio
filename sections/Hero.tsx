'use client';

import React, { useEffect, useRef } from 'react';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { animateHeroEntrance } from '@/animations/hero';

export const Hero: React.FC = () => {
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
    { num: '01', title: 'Cinematic Commercials' },
    { num: '02', title: 'AI-Native Pipelines' },
    { num: '03', title: 'Product Launch Films' },
    { num: '04', title: 'CGI & Spatial 3D' },
    { num: '05', title: 'Brand Motion Systems' },
  ];

  return (
    <section
      ref={heroRef}
      id="hero"
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop: 'calc(var(--header-height) + 2.5rem)',
        paddingBottom: '3rem',
        overflow: 'hidden',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container" style={{ width: '100%' }}>
        {/* Editorial Top Metadata Header */}
        <div
          data-hero-reveal
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingBottom: '2.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: 'clamp(3rem, 6vw, 5.5rem)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: 'var(--accent-light)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 10px var(--accent-glow)',
                display: 'inline-block',
              }}
            />
            <span>COMMERCIAL ADVERTISING &bull; CREATIVE PRODUCTION</span>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            GLOBAL COMMISSIONS &bull; WORLDWIDE
          </div>
        </div>

        {/* Monumental Hero Headline */}
        <div data-hero-reveal style={{ marginBottom: 'clamp(3rem, 6vw, 5.5rem)' }}>
          <h1
            style={{
              fontSize: 'clamp(3rem, 7.8vw, 8.25rem)',
              fontWeight: 800,
              lineHeight: 0.96,
              letterSpacing: '-0.04em',
              maxWidth: '16ch',
              color: 'var(--text-primary)',
            }}
          >
            Advertising Built for the Modern World.
          </h1>
        </div>

        {/* Studio Statement & Action Grid */}
        <div
          data-hero-reveal
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'clamp(2rem, 4vw, 4rem)',
            alignItems: 'start',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '2.5rem',
          }}
        >
          {/* Narrative Pitch */}
          <div
            style={{
              gridColumn: 'span 6',
            }}
            className="hero-narrative-col"
          >
            <p
              style={{
                fontSize: 'clamp(1.15rem, 1.4vw, 1.45rem)',
                lineHeight: 1.65,
                color: 'var(--text-secondary)',
                marginBottom: '2.5rem',
                maxWidth: '48ch',
              }}
            >
              We operate at the convergence of classical cinematic craft, bespoke neural
              synthesis, and architectural 3D. Directing commercial narratives that capture
              culture and elevate brand perception.
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem',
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

          {/* Disciplines Index */}
          <div
            style={{
              gridColumn: '7 / span 6',
            }}
            className="hero-disciplines-col"
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '1.25rem',
              }}
            >
              {'// PRODUCTION DISCIPLINES'}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {disciplines.map((d) => (
                <div
                  key={d.num}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '1.25rem',
                    padding: '0.75rem 0',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'var(--accent)',
                    }}
                  >
                    {d.num}
                  </span>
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
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Coordinates Bar */}
      <div className="container" style={{ width: '100%', marginTop: '3rem' }}>
        <div
          data-hero-reveal
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '1.5rem',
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
                backgroundColor: '#10b981', // Studio active indicator
                display: 'inline-block',
              }}
            />
            <span>STUDIO STATUS: ACTIVE FOR COMMISSIONS</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>SCROLL TO ENTER REEL</span>
            <span>&darr;</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .hero-narrative-col {
            grid-column: span 12 !important;
          }
          .hero-disciplines-col {
            grid-column: span 12 !important;
            margin-top: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
};
