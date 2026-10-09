'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/constants';
import { setupScrollReveal } from '@/animations/reveal';
import { SplineRobotViewer } from '@/components/ui/SplineRobotViewer';
import { ShinyButton } from '@/components/ui/shiny-button';

export const Contact: React.FC = () => {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.contact-reveal-item');
      setupScrollReveal(items);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      style={{
        padding: 'clamp(6rem, 12vw, 11rem) 0 clamp(4rem, 8vw, 7rem) 0',
        backgroundColor: '#08050e',
        position: 'relative',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        overflow: 'hidden',
      }}
    >
      {/* Deep Atmospheric Ambient Lighting Matching Spline 3D Scene */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '10%',
          right: '0%',
          width: '900px',
          height: '750px',
          background:
            'radial-gradient(ellipse at center, rgba(109, 35, 103, 0.22) 0%, rgba(38, 5, 30, 0.12) 45%, transparent 75%)',
          pointerEvents: 'none',
          filter: 'blur(70px)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '0%',
          right: '10%',
          width: '700px',
          height: '400px',
          background:
            'radial-gradient(ellipse at center, rgba(147, 51, 234, 0.18) 0%, rgba(88, 28, 135, 0.08) 50%, transparent 75%)',
          pointerEvents: 'none',
          filter: 'blur(60px)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: '5%',
          width: '550px',
          height: '450px',
          background:
            'radial-gradient(circle at bottom left, rgba(168, 85, 247, 0.09) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(55px)',
        }}
      />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div
          className="contact-grid-container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 1fr)',
            gap: 'clamp(2.5rem, 5vw, 5.5rem)',
            alignItems: 'center',
          }}
        >
          {/* Left-Side Contact Content */}
          <div className="contact-content-column">
            {/* Clean Section Label without '//' */}
            <div
              className="contact-reveal-item"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#c084fc',
                marginBottom: '1.5rem',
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
                  backgroundColor: '#a855f7',
                  boxShadow: '0 0 10px rgba(168, 85, 247, 0.7)',
                  display: 'inline-block',
                }}
              />
              <span>LET&apos;S WORK TOGETHER</span>
            </div>

            {/* High-Impact Headline with 'in Mind?' in signature violet */}
            <h2
              className="contact-reveal-item"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.75rem, 5.75vw, 5.5rem)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 1.04,
                marginBottom: '1.75rem',
                color: '#ffffff',
              }}
            >
              Got a Project<br />
              <span
                style={{
                  color: '#a855f7',
                  textShadow: '0 0 35px rgba(168, 85, 247, 0.35)',
                }}
              >
                in Mind?
              </span>
            </h2>

            {/* Concise Supporting Copy */}
            <p
              className="contact-reveal-item"
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(1.05rem, 1.35vw, 1.25rem)',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                maxWidth: '42ch',
                marginBottom: '2.75rem',
              }}
            >
              We help brands turn ideas into powerful visuals, campaigns and experiences that people
              remember.
            </p>

            {/* Outlined Shiny Pill 'Start a Project →' CTA */}
            <div className="contact-reveal-item">
              <ShinyButton onClick={() => router.push('/book')}>
                Start a Project &rarr;
              </ShinyButton>
            </div>
          </div>

          {/* Right-Side Seamless Stage for Spline 3D Robot Model (No box borders, no clipping) */}
          <div
            id="spline-robot-stage"
            className="contact-reveal-item spline-robot-stage"
            style={{
              position: 'relative',
              width: '100%',
              height: 'clamp(500px, 52vw, 680px)',
              minHeight: '500px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Dedicated clean container for mounting the Spline 3D robot model */}
            <div
              id="spline-model-container"
              data-spline-robot-container="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'auto',
              }}
            >
              <SplineRobotViewer
                key="https://prod.spline.design/C1kkAAipxbe76V3I/scene.splinecode"
                sceneUrl="https://prod.spline.design/C1kkAAipxbe76V3I/scene.splinecode"
              />
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .contact-pill-cta:hover {
          background-color: rgba(168, 85, 247, 0.16) !important;
          border-color: rgba(192, 132, 252, 0.85) !important;
          box-shadow: 0 0 24px rgba(168, 85, 247, 0.45) !important;
          transform: translateY(-2px);
        }

        .contact-pill-cta:hover .contact-cta-arrow {
          transform: translateX(4px);
        }

        @media (max-width: 960px) {
          .contact-grid-container {
            grid-template-columns: 1fr !important;
            gap: 3.5rem !important;
          }
          .spline-robot-stage {
            height: clamp(380px, 52vw, 480px) !important;
            min-height: 380px !important;
          }
        }
      `}</style>
    </section>
  );
};
