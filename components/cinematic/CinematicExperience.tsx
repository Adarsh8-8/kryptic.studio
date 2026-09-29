'use client';

import React, { useRef, useState, useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { buildCinematicTimeline } from '@/animations/cinematic';
import { FeatureStage } from './FeatureStage';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CINEMATIC_FEATURES } from '@/data/features';
import { FeatureContent } from './FeatureContent';

export const CinematicExperience: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const featureContainerRef = useRef<HTMLDivElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const container = containerRef.current;
    const stage = stageRef.current;
    const featureContainer = featureContainerRef.current;
    if (!container || !stage || !featureContainer) return;

    // Collect DOM elements of features
    const featureElements = Array.from(
      featureContainer.querySelectorAll<HTMLElement>('.feature-item')
    );
    if (!featureElements.length) return;

    // Build the reversible timeline
    const timeline = buildCinematicTimeline({
      featureElements,
      onProgress: (p, activeIdx) => {
        setProgress(p);
        setActiveIndex(activeIdx);
      },
    });

    // Create ScrollTrigger pinning the stage and scrubbing the timeline
    const st = ScrollTrigger.create({
      trigger: container,
      pin: stage,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8, // Smooth scrubbed response with natural deceleration
      animation: timeline,
      onUpdate: (self) => {
        // Also ensure continuous progress scrub for canvas
        setProgress(self.progress);
        const idx = Math.min(
          CINEMATIC_FEATURES.length - 1,
          Math.floor(self.progress * CINEMATIC_FEATURES.length)
        );
        setActiveIndex(idx);
      },
    });

    return () => {
      st.kill();
      timeline.kill();
    };
  }, [prefersReducedMotion]);

  // Reduced motion accessible fallback layout
  if (prefersReducedMotion) {
    return (
      <section
        id="experience"
        style={{
          padding: '6rem 0',
          backgroundColor: 'var(--bg-primary)',
        }}
      >
        <div className="container">
          <div style={{ marginBottom: '3rem' }}>
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                letterSpacing: '0.2em',
                color: 'var(--accent)',
              }}
            >
              {'// CINEMATIC CAPABILITIES'}
            </span>
            <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem' }}>
              Our Production Specialties
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2.5rem',
            }}
          >
            {CINEMATIC_FEATURES.map((feature, idx) => (
              <div
                key={feature.id}
                style={{
                  padding: '2rem',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  style={{
                    color: 'var(--accent)',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  {feature.index} — {feature.subtitle}
                </div>
                <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>{feature.title}</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  {feature.description}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {feature.deliverables.map((d) => (
                    <span
                      key={d}
                      style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.5rem',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Full cinematic scroll-driven experience
  return (
    <section
      ref={containerRef}
      id="experience"
      style={{
        position: 'relative',
        height: '550vh', // 550vh total travel distance for 5 smooth features
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      <div ref={stageRef} style={{ width: '100%', height: '100vh', overflow: 'hidden' }}>
        <FeatureStage
          progress={progress}
          activeIndex={activeIndex}
          isReducedMotion={prefersReducedMotion}
          featureContainerRef={featureContainerRef}
        />
      </div>
    </section>
  );
};
