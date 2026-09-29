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
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.work-card');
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
        padding: 'clamp(5rem, 10vw, 9rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
      }}
    >
      <div className="container">
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 'clamp(3rem, 6vw, 5rem)',
            gap: '2rem',
          }}
        >
          <div>
            <SectionLabel label="Selected Works" number="03" />
            <h2
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
              }}
            >
              Recent Productions
            </h2>
          </div>

          <p style={{ maxWidth: '40ch', fontSize: '1.05rem', color: 'var(--text-muted)' }}>
            Each production is an uncompromising fusion of cinematography, algorithmic pipelines,
            and precise spatial direction.
          </p>
        </div>

        {/* Featured Hero Project */}
        <div
          className="work-card"
          style={{
            marginBottom: 'clamp(3rem, 6vw, 5rem)',
            position: 'relative',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          {/* Visual Container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              maxHeight: '620px',
              backgroundColor: '#0d0b14',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {featured.image ? (
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                sizes="(max-width: 1400px) 100vw, 1400px"
                style={{ objectFit: 'cover' }}
                loading="lazy"
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: featured.gradient || 'linear-gradient(135deg, #181126 0%, #0d0b14 100%)',
                }}
              />
            )}

            {/* Subtle Gradient Scrim */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(7, 7, 9, 0.9) 0%, rgba(7, 7, 9, 0.2) 50%, rgba(7, 7, 9, 0) 100%)',
              }}
            />

            {/* In-picture Badge */}
            <div
              style={{
                position: 'absolute',
                top: '1.5rem',
                left: '1.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                padding: '0.35rem 0.75rem',
                backgroundColor: 'rgba(7, 7, 9, 0.7)',
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--accent)',
              }}
            >
              FEATURED PRODUCTION
            </div>
          </div>

          {/* Project Details */}
          <div
            style={{
              padding: 'clamp(1.5rem, 3vw, 2.5rem)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '1.5rem',
            }}
          >
            <div style={{ maxWidth: '650px' }}>
              <div
                style={{
                  fontSize: '0.85rem',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--accent)',
                  marginBottom: '0.5rem',
                }}
              >
                {featured.category}
              </div>
              <h3
                style={{
                  fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                  fontWeight: 700,
                  marginBottom: '0.75rem',
                }}
              >
                {featured.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {featured.description}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                textAlign: 'right',
                minWidth: '160px',
              }}
              className="featured-meta"
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>FORMAT</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                {featured.format}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                YEAR
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                {featured.year}
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Varied Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
          }}
        >
          {secondary.map((proj) => (
            <div
              key={proj.id}
              className="work-card"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Aspect Ratio Box */}
              <div
                style={{
                  width: '100%',
                  aspectRatio: proj.aspect === 'tall' ? '4 / 3' : '16 / 10',
                  background: proj.gradient || 'linear-gradient(135deg, #140e24 0%, #09080e 100%)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  {proj.year}
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: '2rem' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--accent)',
                    marginBottom: '0.5rem',
                  }}
                >
                  {proj.category}
                </div>
                <h3
                  style={{
                    fontSize: '1.5rem',
                    fontWeight: 700,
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
          ))}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 600px) {
          .featured-meta {
            text-align: left !important;
          }
        }
      `}</style>
    </section>
  );
};
