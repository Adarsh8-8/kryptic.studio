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

  const capabilities = [
    'Cinematic Advertisements',
    'AI-Powered Advertising',
    'Product Films',
    'CGI / 3D Visuals',
    'Social Campaigns',
    'Brand Visuals',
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
        justifyContent: 'center',
        paddingTop: 'var(--header-height)',
        paddingBottom: '4rem',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ width: '100%' }}>
        {/* Studio Eyebrow */}
        <div data-hero-reveal style={{ marginBottom: '1.5rem' }}>
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'var(--accent)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 12px var(--accent-glow)',
              }}
            />
            KRYPTIC.STUDIO — CREATIVE PRODUCTION
          </span>
        </div>

        {/* Hero Title */}
        <h1
          data-hero-reveal
          style={{
            fontSize: 'clamp(2.75rem, 6.5vw, 6.75rem)',
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: '-0.035em',
            maxWidth: '18ch',
            marginBottom: '2.5rem',
          }}
        >
          Advertising Built for the Modern World.
        </h1>

        {/* Narrative & Capabilities Breakdown */}
        <div
          data-hero-reveal
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
            alignItems: 'start',
            maxWidth: '1100px',
            marginBottom: '3.5rem',
          }}
        >
          <p
            style={{
              fontSize: 'clamp(1.1rem, 1.35vw, 1.4rem)',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
            }}
          >
            We operate at the convergence of high-concept cinema, cutting-edge AI pipelines, and
            sculptural 3D rendering. Creating commercial narratives that capture culture and endure.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.625rem',
            }}
          >
            {capabilities.map((item) => (
              <span
                key={item}
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  padding: '0.45rem 0.85rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '2px',
                  color: 'var(--text-muted)',
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Action Controls */}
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
            Explore Reel
          </MagneticButton>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <div
        data-hero-reveal
        style={{
          position: 'absolute',
          bottom: '2rem',
          left: 'var(--container-padding)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.75rem',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}
      >
        <div
          style={{
            width: '1px',
            height: '24px',
            backgroundColor: 'var(--border-subtle)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '50%',
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>
        <span>SCROLL TO DISCOVER</span>
      </div>
    </section>
  );
};
