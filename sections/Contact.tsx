'use client';

import React, { useEffect, useRef, useState } from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SITE_CONFIG } from '@/lib/constants';
import { setupScrollReveal } from '@/animations/reveal';

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.contact-reveal-item');
      setupScrollReveal(items);
    }
  }, []);

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      style={{
        padding: 'clamp(7rem, 14vw, 14rem) 0 clamp(5rem, 10vw, 9rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle Atmospheric Stage Spotlight */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '900px',
          height: '450px',
          background:
            'radial-gradient(circle at 50% 100%, rgba(157, 78, 221, 0.12) 0%, rgba(6, 6, 8, 0) 75%)',
          pointerEvents: 'none',
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ maxWidth: '1080px' }}>
          <SectionLabel label="New Commissions" number="06" />

          {/* Monumental Final Statement Headline */}
          <h2
            className="contact-reveal-item"
            style={{
              fontSize: 'clamp(3rem, 7.5vw, 7.75rem)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 0.96,
              marginBottom: '3rem',
              color: 'var(--text-primary)',
            }}
          >
            Let&apos;s Build Something Worth Watching.
          </h2>

          <p
            className="contact-reveal-item"
            style={{
              fontSize: 'clamp(1.15rem, 1.4vw, 1.45rem)',
              color: 'var(--text-secondary)',
              lineHeight: 1.65,
              maxWidth: '44ch',
              marginBottom: '4rem',
            }}
          >
            Whether commissioning a flagship brand commercial, an architectural product film, or an
            experimental synthetic visual pipeline — our studio is prepared.
          </p>

          {/* Action Row */}
          <div
            className="contact-reveal-item"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '3rem',
              alignItems: 'flex-start',
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: '3rem',
            }}
          >
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <MagneticButton href={`mailto:${SITE_CONFIG.contactEmail}`} variant="primary">
                Talk to Our Team
              </MagneticButton>

              <button
                onClick={handleCopyEmail}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: copied ? 'var(--accent-light)' : 'var(--text-muted)',
                  border: '1px solid var(--border-subtle)',
                  padding: '1.05rem 1.75rem',
                  borderRadius: '1px',
                  cursor: 'pointer',
                  transition: 'all 200ms ease',
                }}
              >
                {copied ? 'EMAIL COPIED TO CLIPBOARD' : 'COPY DIRECT ADDRESS'}
              </button>
            </div>

            {/* Direct Prominent Email Display */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                {'// DIRECT INQUIRIES & TREATMENTS'}
              </span>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                style={{
                  fontSize: 'clamp(1.5rem, 3.2vw, 3rem)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                  display: 'inline-block',
                  transition: 'color 200ms ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--accent-light)';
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
