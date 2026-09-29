'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { PROJECTS_DATA } from '@/data/projects';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { setupScrollReveal } from '@/animations/reveal';

export const Work: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.work-reveal-item');
      setupScrollReveal(items);
    }
  }, []);

  const featured = PROJECTS_DATA.find((p) => p.featured) || PROJECTS_DATA[0];
  const secondary = PROJECTS_DATA.filter((p) => p.id !== featured.id);

  return (
    <section
      ref={sectionRef}
      id="work"
      style={{
        padding: 'clamp(6rem, 11vw, 11rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 'clamp(3.5rem, 7vw, 6.5rem)',
            gap: '2.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '2.5rem',
          }}
        >
          <div>
            <SectionLabel label="Selected Works" number="04" />
            <h2
              style={{
                fontSize: 'clamp(2.75rem, 5.8vw, 5.5rem)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 0.98,
              }}
            >
              Recent Productions
            </h2>
          </div>

          <p
            style={{
              maxWidth: '38ch',
              fontSize: '1.1rem',
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
            }}
          >
            Each release represents a bespoke synthesis of cinematic staging, computational
            aesthetics, and physical-grade lighting.
          </p>
        </div>

        {/* Featured Dominant Project */}
        <div
          className="work-reveal-item"
          style={{
            marginBottom: 'clamp(4rem, 8vw, 7rem)',
            position: 'relative',
          }}
        >
          {/* Monumental Cinematic Image Frame */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              maxHeight: '660px',
              backgroundColor: '#0a0a0d',
              overflow: 'hidden',
              borderRadius: '1px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {featured.image ? (
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                sizes="(max-width: 1440px) 100vw, 1440px"
                style={{ objectFit: 'cover' }}
                loading="lazy"
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background:
                    featured.gradient || 'linear-gradient(135deg, #181126 0%, #0a0a0d 100%)',
                }}
              />
            )}

            {/* Cinematic Shadow Scrim */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(6, 6, 8, 0.92) 0%, rgba(6, 6, 8, 0.2) 60%, rgba(6, 6, 8, 0) 100%)',
              }}
            />

            {/* In-Frame Status Marker */}
            <div
              style={{
                position: 'absolute',
                top: '2rem',
                left: '2rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                padding: '0.4rem 0.85rem',
                backgroundColor: 'rgba(6, 6, 8, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid var(--border-light)',
                color: 'var(--accent-light)',
              }}
            >
              {'// FEATURED FILM • 4K MASTER'}
            </div>
          </div>

          {/* Project Architectural Credit Row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingTop: '2rem',
              borderBottom: '1px solid var(--border-subtle)',
              paddingBottom: '2rem',
              gap: '2rem',
            }}
          >
            <div style={{ maxWidth: '640px' }}>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-light)',
                  marginBottom: '0.65rem',
                }}
              >
                {featured.category}
              </div>
              <h3
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.75rem)',
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.05,
                  marginBottom: '1rem',
                }}
              >
                {featured.title}
              </h3>
              <p
                style={{
                  fontSize: '1.1rem',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                }}
              >
                {featured.description}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                minWidth: '220px',
                textAlign: 'right',
              }}
              className="featured-meta-block"
            >
              <div>
                <span style={{ color: 'var(--text-dim)' }}>SERIES: </span>
                <span style={{ color: 'var(--text-primary)' }}>{featured.specId}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-dim)' }}>FORMAT: </span>
                <span style={{ color: 'var(--text-primary)' }}>{featured.format}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-dim)' }}>PIPELINE: </span>
                <span style={{ color: 'var(--accent-light)' }}>HYBRID AI / CGI</span>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Asymmetric Portfolio Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'clamp(2rem, 4vw, 4rem)',
          }}
        >
          {secondary.map((proj, idx) => {
            const isWide = idx === 0;
            const colSpan = isWide ? 'span 7' : 'span 5';

            return (
              <div
                key={proj.id}
                className="work-reveal-item secondary-work-card"
                style={{
                  gridColumn: colSpan,
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                }}
              >
                {/* Visual Ratio Box */}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: isWide ? '16 / 10' : '4 / 5',
                    background:
                      proj.gradient || 'linear-gradient(135deg, #140e24 0%, #08080c 100%)',
                    overflow: 'hidden',
                    borderRadius: '1px',
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '1.75rem',
                    transition: 'border-color 300ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-strong)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '1.5rem',
                      left: '1.5rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--text-muted)',
                    }}
                  >
                    PRODUCTION SPEC &bull; {proj.specId}
                  </div>
                </div>

                {/* Metadata */}
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--accent-light)',
                      marginBottom: '0.45rem',
                    }}
                  >
                    {proj.category}
                  </div>
                  <h3
                    style={{
                      fontSize: 'clamp(1.5rem, 2.2vw, 2.25rem)',
                      fontWeight: 700,
                      letterSpacing: '-0.025em',
                      marginBottom: '0.75rem',
                    }}
                  >
                    {proj.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.95rem',
                      lineHeight: 1.6,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {proj.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .secondary-work-card {
            grid-column: span 12 !important;
          }
          .featured-meta-block {
            text-align: left !important;
          }
        }
      `}</style>
    </section>
  );
};
