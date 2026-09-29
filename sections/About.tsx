'use client';

import React, { useEffect, useRef } from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { setupScrollReveal } from '@/animations/reveal';

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.about-manifesto-item');
      setupScrollReveal(items);
    }
  }, []);

  const principles = [
    {
      num: '01',
      title: 'Cinematic Thinking',
      description:
        'Every frame demands intention. We apply classical cinematography principles — lighting ratios, optical lenses, tonal composition, and emotional pacing — to synthetic and digital mediums.',
    },
    {
      num: '02',
      title: 'AI-Native Production',
      description:
        'We do not treat artificial intelligence as a low-cost substitute, but as a revolutionary optical lens. Our custom diffusion workflows orchestrate compositions that were physically unfilmable.',
    },
    {
      num: '03',
      title: 'Visual Precision',
      description:
        'From micro-bevels on engineered surfaces to the physical accuracy of atmospheric haze, luxury resides in obsessing over the final five percent of craft that others abandon.',
    },
    {
      num: '04',
      title: 'Built for Modern Brands',
      description:
        'Attention spans have contracted, but admiration for monumental craft remains instinctual. We engineer campaigns with algorithmic retention and cultural longevity.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      style={{
        padding: 'clamp(6rem, 11vw, 11rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container">
        {/* Manifesto Header */}
        <div style={{ marginBottom: 'clamp(4rem, 8vw, 7rem)' }}>
          <SectionLabel label="Studio Manifesto" number="05" />

          <h2
            className="about-manifesto-item"
            style={{
              fontSize: 'clamp(2.75rem, 6.2vw, 6.25rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 0.98,
              maxWidth: '18ch',
              marginBottom: '3rem',
            }}
          >
            We Don&apos;t Make Noise. We Create Monuments.
          </h2>

          <div
            className="about-manifesto-item"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: 'clamp(2rem, 4vw, 4rem)',
              borderTop: '1px solid var(--border-subtle)',
              paddingTop: '2.5rem',
            }}
          >
            <div style={{ gridColumn: 'span 6' }} className="manifesto-col">
              <p
                style={{
                  fontSize: 'clamp(1.15rem, 1.35vw, 1.4rem)',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                }}
              >
                Kryptic.studio is an independent creative production house founded on a singular
                conviction: contemporary advertising has become homogenized, and the brands that
                endure will be those that command respect through visual excellence.
              </p>
            </div>
            <div style={{ gridColumn: '7 / span 6' }} className="manifesto-col">
              <p
                style={{
                  fontSize: 'clamp(1.15rem, 1.35vw, 1.4rem)',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                }}
              >
                By fusing traditional cinematic discipline with generative diffusion models and
                spatial CGI pipelines, we dismantle the compromise between radical conceptual
                ambition and rapid commercial execution.
              </p>
            </div>
          </div>
        </div>

        {/* 4 Core Principles Architecture Grid */}
        <div
          style={{
            borderTop: '1px solid var(--border-strong)',
            paddingTop: '3.5rem',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginBottom: '2.5rem',
            }}
          >
            {'// FOUR FOUNDATIONAL PRINCIPLES'}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 'clamp(2rem, 3.5vw, 3.5rem)',
            }}
          >
            {principles.map((p) => (
              <div
                key={p.num}
                className="about-manifesto-item"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: 'var(--accent-light)',
                  }}
                >
                  [{p.num}]
                </div>

                <h3
                  style={{
                    fontSize: 'clamp(1.4rem, 1.8vw, 1.85rem)',
                    fontWeight: 800,
                    letterSpacing: '-0.025em',
                    lineHeight: 1.1,
                  }}
                >
                  {p.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.975rem',
                    lineHeight: 1.65,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .manifesto-col {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </section>
  );
};
