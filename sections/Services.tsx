'use client';

import React, { useEffect, useRef } from 'react';
import { SERVICES_DATA } from '@/data/services';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { setupScrollReveal } from '@/animations/reveal';

export const Services: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.editorial-service-item');
      setupScrollReveal(items);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      style={{
        padding: 'clamp(6rem, 11vw, 11rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div style={{ marginBottom: 'clamp(3.5rem, 7vw, 6.5rem)' }}>
          <SectionLabel label="Editorial Capabilities" number="03" />
          <h2
            style={{
              fontSize: 'clamp(2.75rem, 5.8vw, 5.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 0.98,
              maxWidth: '18ch',
            }}
          >
            Engineering What Cannot Be Ignored.
          </h2>
        </div>

        {/* Editorial Horizontal List */}
        <div
          style={{
            borderTop: '1px solid var(--border-strong)',
          }}
        >
          {SERVICES_DATA.map((service) => (
            <div
              key={service.id}
              className="editorial-service-item"
              style={{
                borderBottom: '1px solid var(--border-subtle)',
                padding: 'clamp(2.75rem, 4.5vw, 4.25rem) 0',
                transition:
                  'background-color 300ms ease, padding-left 350ms cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.015)';
                e.currentTarget.style.paddingLeft = '1.5rem';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.paddingLeft = '0px';
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(12, 1fr)',
                  gap: '2rem',
                  alignItems: 'baseline',
                }}
              >
                {/* Large Editorial Number */}
                <div
                  style={{
                    gridColumn: 'span 2',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'clamp(1.5rem, 2.5vw, 2.5rem)',
                    fontWeight: 700,
                    color: 'var(--accent-light)',
                  }}
                >
                  {service.number}
                </div>

                {/* Title & Tagline */}
                <div
                  style={{
                    gridColumn: 'span 5',
                  }}
                  className="service-col-title"
                >
                  <h3
                    style={{
                      fontSize: 'clamp(2rem, 3.2vw, 3.25rem)',
                      fontWeight: 800,
                      letterSpacing: '-0.03em',
                      lineHeight: 1.05,
                      marginBottom: '0.65rem',
                    }}
                  >
                    {service.title}
                  </h3>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      letterSpacing: '0.12em',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {service.tagline}
                  </div>
                </div>

                {/* Description & Capabilities */}
                <div
                  style={{
                    gridColumn: 'span 5',
                  }}
                  className="service-col-desc"
                >
                  <p
                    style={{
                      fontSize: 'clamp(1.05rem, 1.2vw, 1.2rem)',
                      lineHeight: 1.65,
                      color: 'var(--text-secondary)',
                      marginBottom: '1.75rem',
                    }}
                  >
                    {service.description}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.6rem 1.25rem',
                    }}
                  >
                    {service.capabilities.map((cap) => (
                      <span
                        key={cap}
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)',
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}
                      >
                        <span
                          style={{
                            width: '3px',
                            height: '3px',
                            backgroundColor: 'var(--accent)',
                            display: 'inline-block',
                          }}
                        />
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .service-col-title {
            grid-column: span 10 !important;
          }
          .service-col-desc {
            grid-column: 3 / span 10 !important;
            margin-top: 1.25rem;
          }
        }
        @media (max-width: 600px) {
          .service-col-title {
            grid-column: span 12 !important;
          }
          .service-col-desc {
            grid-column: span 12 !important;
            margin-top: 1rem;
          }
        }
      `}</style>
    </section>
  );
};
