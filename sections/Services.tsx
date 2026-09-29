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
        padding: 'clamp(5rem, 10vw, 9rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div style={{ marginBottom: 'clamp(3rem, 6vw, 5rem)' }}>
          <SectionLabel label="Core Capabilities" number="02" />
          <h2
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              maxWidth: '20ch',
            }}
          >
            Engineering What Cannot Be Ignored.
          </h2>
        </div>

        {/* Editorial Horizontal List */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          {SERVICES_DATA.map((service) => (
            <div
              key={service.id}
              className="editorial-service-item"
              style={{
                borderBottom: '1px solid var(--border-subtle)',
                padding: 'clamp(2.5rem, 4vw, 3.5rem) 0',
                transition: 'background-color 300ms ease, padding-left 300ms cubic-bezier(0.16, 1, 0.3, 1)',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.015)';
                e.currentTarget.style.paddingLeft = '1.25rem';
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
                  gap: '1.5rem',
                  alignItems: 'baseline',
                }}
              >
                {/* Number */}
                <div
                  style={{
                    gridColumn: 'span 2',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.5rem, 2.5vw, 2.25rem)',
                    fontWeight: 800,
                    color: 'var(--accent)',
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
                      fontSize: 'clamp(1.75rem, 2.75vw, 2.75rem)',
                      fontWeight: 700,
                      letterSpacing: '-0.025em',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {service.title}
                  </h3>
                  <div
                    style={{
                      fontSize: '0.875rem',
                      letterSpacing: '0.05em',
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
                      fontSize: '1.05rem',
                      lineHeight: 1.6,
                      color: 'var(--text-secondary)',
                      marginBottom: '1.25rem',
                    }}
                  >
                    {service.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    {service.capabilities.map((cap) => (
                      <span
                        key={cap}
                        style={{
                          fontSize: '0.75rem',
                          color: 'var(--text-muted)',
                          padding: '0.2rem 0.5rem',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '2px',
                        }}
                      >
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
            margin-top: 1rem;
          }
        }
        @media (max-width: 600px) {
          .service-col-title {
            grid-column: span 12 !important;
          }
          .service-col-desc {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </section>
  );
};
