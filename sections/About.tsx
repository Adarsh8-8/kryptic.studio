'use client';

import React, { useEffect, useRef } from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { setupScrollReveal } from '@/animations/reveal';

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.about-reveal');
      setupScrollReveal(items);
    }
  }, []);

  const values = [
    {
      num: '01',
      title: 'Cinematic Thinking',
      description:
        'Every frame must possess intentionality. We apply classical cinematography principles — lighting ratios, lenses, composition, and emotional rhythm — to digital and synthetic mediums.',
    },
    {
      num: '02',
      title: 'AI-Native Production',
      description:
        'We do not treat artificial intelligence as a shortcut, but as a brand-new optical instrument. Our proprietary neural workflows unlock visual compositions that were previously unfilmable.',
    },
    {
      num: '03',
      title: 'Visual Precision',
      description:
        'From micro-bevels on 3D typography to the color calibration of highlights, we believe luxury resides in obsessing over the final five percent of fidelity.',
    },
    {
      num: '04',
      title: 'Built for Modern Brands',
      description:
        'Attention spans have fragmented, but admiration for craft remains universal. We design campaigns engineered for instant cultural retention without sacrificing artistic integrity.',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      style={{
        padding: 'clamp(5rem, 10vw, 9rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 'clamp(3rem, 6vw, 5rem)' }}>
          <SectionLabel label="About the Studio" number="04" />
          <h2
            className="about-reveal"
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              maxWidth: '22ch',
              marginBottom: '2rem',
            }}
          >
            We Don&apos;t Make Noise. We Create Monuments.
          </h2>

          <div
            className="about-reveal"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2.5rem',
              maxWidth: '1100px',
            }}
          >
            <p style={{ fontSize: '1.2rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
              Kryptic.studio is an independent creative production studio founded on a singular
              premise: modern commercial advertising has become homogenized, and the brands that
              win will be the ones that dare to be cinematic again.
            </p>
            <p style={{ fontSize: '1.2rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
              By merging traditional film discipline with custom generative models and spatial 3D
              pipelines, we dismantle the friction between bold conceptual ambition and rapid
              production velocity.
            </p>
          </div>
        </div>

        {/* 4 Core Values */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '2rem',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '3.5rem',
          }}
        >
          {values.map((v) => (
            <div
              key={v.num}
              className="about-reveal"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: 'var(--accent)',
                }}
              >
                {v.num}
              </div>
              <h3
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                }}
              >
                {v.title}
              </h3>
              <p
                style={{
                  fontSize: '0.95rem',
                  lineHeight: 1.65,
                  color: 'var(--text-secondary)',
                }}
              >
                {v.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
