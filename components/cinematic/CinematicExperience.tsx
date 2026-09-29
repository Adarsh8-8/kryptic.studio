'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { buildCinematicTimeline } from '@/animations/cinematic';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CINEMATIC_FEATURES } from '@/data/features';
import { FeatureContent } from './FeatureContent';
import { ProgressIndicator } from './ProgressIndicator';
import { HeroFrameManager } from '@/lib/canvas/HeroFrameManager';

const NATURAL_WIDTH = 1920;
const NATURAL_HEIGHT = 1080;
const ASPECT_RATIO = NATURAL_WIDTH / NATURAL_HEIGHT; // 16:9
const TOTAL_FRAMES = 100;

export const CinematicExperience: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const featureContainerRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<HeroFrameManager | null>(null);
  const currentFrameRef = useRef<number>(0);
  const dimensionsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Draw a specific frame onto the full-screen canvas with cinematic cover crop
  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    const manager = managerRef.current;
    if (!canvas || !manager) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const img = manager.getNearestLoadedImage(frameIndex);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const { width: cssW, height: cssH } = dimensionsRef.current;
    if (cssW === 0 || cssH === 0) return;

    const canvasRatio = cssW / cssH;
    let drawW = cssW;
    let drawH = cssH;
    let offsetX = 0;
    let offsetY = 0;

    // Cinematic cover-style crop: fill viewport, never distort, center subject
    if (canvasRatio > ASPECT_RATIO) {
      drawW = cssW;
      drawH = cssW / ASPECT_RATIO;
      offsetX = 0;
      offsetY = (cssH - drawH) / 2;
    } else {
      drawH = cssH;
      drawW = cssH * ASPECT_RATIO;
      offsetX = (cssW - drawW) / 2;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    currentFrameRef.current = frameIndex;
  }, []);

  // Update canvas internal pixel buffer matching devicePixelRatio
  const updateCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || window.innerWidth;
    const cssH = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    dimensionsRef.current = { width: cssW, height: cssH, dpr };

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);

    const ctx = canvas.getContext('2d', { alpha: false });
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    drawFrame(currentFrameRef.current);
  }, [drawFrame]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const featureContainer = featureContainerRef.current;
    if (!section || !canvas || !featureContainer) return;

    // Initialize progressive frame manager for the 100 PNG frames
    const manager = new HeroFrameManager({
      totalFrames: TOTAL_FRAMES,
      basePath: '/frames',
      filePrefix: 'ezgif-frame-',
      fileExtension: '.png',
      padLength: 3,
      cacheLimit: 28,
      onInitialFrameReady: () => {
        // Draw frame 0 immediately once ready
        drawFrame(0);
      },
    });

    managerRef.current = manager;

    // Set initial canvas resolution
    updateCanvasDimensions();

    // If reduced motion is requested, render static initial frame and skip ScrollTrigger pin
    if (prefersReducedMotion) {
      drawFrame(0);
      return () => {
        manager.destroy();
        managerRef.current = null;
      };
    }

    // Collect DOM elements of features for GSAP timeline
    const featureElements = Array.from(
      featureContainer.querySelectorAll<HTMLElement>('.feature-item')
    );
    if (!featureElements.length) return;

    // Build the reversible feature transitions timeline
    const timeline = buildCinematicTimeline({
      featureElements,
    });

    // Scroll distance: 4 full viewport heights of travel for 100 frames
    const scrollTravel = window.innerHeight * 4;

    // Create ScrollTrigger that properly pins the section
    const st = ScrollTrigger.create({
      trigger: section,
      pin: true,
      pinSpacing: true,
      start: 'top top',
      end: () => `+=${scrollTravel}`,
      scrub: true, // Tied directly to scroll progress with NO drifting
      animation: timeline,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress; // Exactly 0.0 to 1.0
        setProgress(p);

        // Map progress directly to frame index: 0 to 99
        const targetFrame = Math.min(
          TOTAL_FRAMES - 1,
          Math.max(0, Math.round(p * (TOTAL_FRAMES - 1)))
        );

        // Preload frames around target in the scrub direction
        manager.preloadWindow(targetFrame, self.direction);

        // Render directly to canvas (synchronous with scroll)
        drawFrame(targetFrame);

        // Update active index for indicator (0 to 4)
        const idx = Math.min(
          CINEMATIC_FEATURES.length - 1,
          Math.floor(p * CINEMATIC_FEATURES.length)
        );
        setActiveIndex(idx);
      },
    });

    // Recalibrate trigger positions
    ScrollTrigger.refresh();

    const handleResize = () => {
      updateCanvasDimensions();
      ScrollTrigger.refresh();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      st.kill();
      timeline.kill();
      manager.destroy();
      managerRef.current = null;
    };
  }, [prefersReducedMotion, drawFrame, updateCanvasDimensions]);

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
            {CINEMATIC_FEATURES.map((feature) => (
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

  // Full cinematic pinned scroll-driven experience
  return (
    <section
      ref={sectionRef}
      id="experience"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      {/* Full-bleed HTML5 Canvas rendering the actual 100 PNG frames */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Subtle atmospheric radial tint (preserving the PNG sequence) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, rgba(157, 78, 221, 0.05) 0%, rgba(6, 6, 8, 0) 75%)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      {/* Floating Foreground Content Layout */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 3,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'calc(var(--header-height) + 2.5rem)',
          paddingBottom: '3rem',
          pointerEvents: 'none',
        }}
      >
        {/* Top Header Tag */}
        <div style={{ pointerEvents: 'auto' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--accent-light)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            <span
              style={{
                width: '5px',
                height: '5px',
                backgroundColor: 'var(--accent)',
                borderRadius: '1px',
              }}
            />
            <span>[ 02 // SIGNATURE CAPABILITIES ]</span>
          </span>
        </div>

        {/* Feature Cards Mount Area */}
        <div
          ref={featureContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '560px',
            minHeight: '360px',
            pointerEvents: 'auto',
          }}
        >
          {CINEMATIC_FEATURES.map((feature, idx) => (
            <FeatureContent
              key={feature.id}
              feature={feature}
              dataIndex={idx}
            />
          ))}
        </div>

        {/* Bottom Status / Progress Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'auto',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.25rem',
          }}
        >
          <ProgressIndicator activeIndex={activeIndex} progress={progress} />

          <div
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.65rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
            className="scroll-indicator-text"
          >
            <span>TIMELINE SCRUB ACTIVE</span>
            <span>&bull;</span>
            <span>STOP SCROLL TO FREEZE</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (min-width: 768px) {
          .scroll-indicator-text {
            display: flex !important;
          }
        }
      `}</style>
    </section>
  );
};
