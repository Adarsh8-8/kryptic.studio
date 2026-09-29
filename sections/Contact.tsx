'use client';

import React, { useEffect, useRef } from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SITE_CONFIG } from '@/lib/constants';
import { setupScrollReveal } from '@/animations/reveal';

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.contact-reveal');
      setupScrollReveal(items);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      style={{
        padding: 'clamp(6rem, 12vw, 11rem) 0 clamp(4rem, 8vw, 7rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Ambient Light Spot */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '800px',
          height: '400px',
          background:
            'radial-gradient(circle at 50% 100%, rgba(168, 85, 247, 0.12) 0%, rgba(7, 7, 9, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ maxWidth: '960px' }}>
          <SectionLabel label="Start a Collaboration" number="05" />

          {/* Large Major Headline */}
          <h2
            className="contact-reveal"
            style={{
              fontSize: 'clamp(2.75rem, 6.5vw, 6.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 1.04,
              marginBottom: '2rem',
            }}
          >
            Let&apos;s Build Something Worth Watching.
          </h2>

          <p
            className="contact-reveal"
            style={{
              fontSize: 'clamp(1.15rem, 1.4vw, 1.5rem)',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              maxWidth: '38ch',
              marginBottom: '3rem',
            }}
          >
            Whether commissioning a global commercial campaign, a hero product film, or an
            experimental AI brand system — our directors and technical artists are ready.
          </p>

          <div
            className="contact-reveal"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2.5rem',
              alignItems: 'flex-start',
            }}
          >
            <MagneticButton href={`mailto:${SITE_CONFIG.contactEmail}`} variant="primary">
              Talk to Our Team
            </MagneticButton>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                DIRECT INQUIRIES
              </span>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                style={{
                  fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  letterSpacing: '-0.01em',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--accent-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-primary)';
                }}
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
