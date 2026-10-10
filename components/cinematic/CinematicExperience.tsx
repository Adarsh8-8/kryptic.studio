'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { buildCinematicTimeline } from '@/animations/cinematic';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CINEMATIC_FEATURES } from '@/data/features';
import { FeatureContent } from './FeatureContent';
import { HeroFrameManager } from '@/lib/canvas/HeroFrameManager';
import { KsLogo } from '@/components/ui/KsLogo';
import { CANVAS_CONFIG } from '@/lib/constants';

const NATURAL_WIDTH = 1920;
const NATURAL_HEIGHT = 1080;
const ASPECT_RATIO = NATURAL_WIDTH / NATURAL_HEIGHT; // 16:9
const TOTAL_FRAMES = 262;

export const CinematicExperience: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const featureContainerRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<HeroFrameManager | null>(null);
  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(0);
  const dimensionsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Draw a specific frame onto the full-screen canvas with cinematic cover crop
  // Background, lighting, artwork, and camera are 100% original and untouched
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

  // Update canvas internal pixel buffer matching devicePixelRatio capped at 1.5 for memory safety
  const updateCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || window.innerWidth;
    const cssH = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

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

    // Initialize progressive frame manager for the 262 PNG frames
    const manager = new HeroFrameManager({
      totalFrames: TOTAL_FRAMES,
      basePath: CANVAS_CONFIG.framesPath,
      filePrefix: CANVAS_CONFIG.filePrefix,
      fileExtension: CANVAS_CONFIG.fileExtension,
      padLength: CANVAS_CONFIG.padLength,
      cacheLimit: 20,
      onInitialFrameReady: () => {
        drawFrame(0);
      },
      onFrameLoaded: (loadedIndex) => {
        if (loadedIndex === targetFrameRef.current) {
          drawFrame(loadedIndex);
        }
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

    // Scroll distance: consistent smooth travel across 262 frames
    const scrollTravel = window.innerHeight * 10.48;

    // Create ScrollTrigger that properly pins the section
    const st = ScrollTrigger.create({
      trigger: section,
      pin: true,
      pinSpacing: true,
      start: 'top top',
      end: () => `+=${scrollTravel}`,
      scrub: true,
      animation: timeline,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;

        // Map progress directly to frame index: 0 to 261 (262 frames total)
        const targetFrame = Math.min(
          TOTAL_FRAMES - 1,
          Math.max(0, Math.round(p * (TOTAL_FRAMES - 1)))
        );

        targetFrameRef.current = targetFrame;

        // Preload frames around target in the scrub direction with velocity awareness
        const velocity = typeof self.getVelocity === 'function' ? self.getVelocity() : 0;
        manager.preloadWindow(targetFrame, velocity);

        // Render directly to canvas (synchronous with scroll)
        drawFrame(targetFrame);

        // Update active index for indicator only when changed
        const idx = Math.min(
          CINEMATIC_FEATURES.length - 1,
          Math.floor(p * CINEMATIC_FEATURES.length)
        );
        if (idx !== activeIndexRef.current) {
          activeIndexRef.current = idx;
          setActiveIndex(idx);
        }
      },
    });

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
              02 / SIGNATURE CAPABILITIES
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
                  {feature.index} / {feature.subtitle.toUpperCase()}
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
      {/* Full-bleed HTML5 Canvas rendering the continuous 262 PNG frames */}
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

      {/* Stationary Viewport Overlay System — 100% Contained, Stable Across All 262 Frames */}
      <div
        className="cinematic-viewport-overlay"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          pointerEvents: 'none',
          width: '100%',
          height: '100%',
        }}
      >
        {/* Large Semi-Transparent Dark Glass Editorial Panel on Left Side */}
        <div
          className="cinematic-editorial-panel"
          style={{
            position: 'absolute',
            left: 'clamp(1.75rem, 4vw, 4.5rem)',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 'clamp(460px, 36vw, 680px)',
            borderRadius: '26px',
            background:
              'linear-gradient(135deg, rgba(20, 15, 32, 0.24) 0%, rgba(10, 8, 18, 0.18) 100%)',
            backdropFilter: 'blur(4px) saturate(115%)',
            WebkitBackdropFilter: 'blur(4px) saturate(115%)',
            border: '1px solid rgba(230, 215, 255, 0.14)',
            boxShadow:
              '0 16px 40px rgba(0, 0, 0, 0.32), 0 0 20px rgba(168, 85, 247, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
            padding: 'clamp(2rem, 2.8vw, 3rem)',
            pointerEvents: 'auto',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 15,
            transition: 'border-color 300ms ease, box-shadow 300ms ease',
          }}
        >
          {/* Stable Inner Container for Seamless Feature Step Transitions */}
          <div
            ref={featureContainerRef}
            style={{
              position: 'relative',
              width: '100%',
              minHeight: 'clamp(350px, 45vh, 410px)',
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
        </div>

        {/* Small Translucent Premium Kryptic Banner on Bottom-Right */}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            const contactEl = document.getElementById('contact');
            if (contactEl) {
              contactEl.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="kryptic-brand-banner"
          style={{
            position: 'absolute',
            right: 'clamp(2rem, 4.5vw, 4.5rem)',
            bottom: 'clamp(2.5rem, 5vh, 4rem)',
            backgroundColor: 'rgba(14, 10, 22, 0.54)',
            backdropFilter: 'blur(22px) saturate(140%)',
            WebkitBackdropFilter: 'blur(22px) saturate(140%)',
            border: '1px solid rgba(168, 85, 247, 0.28)',
            borderRadius: '22px',
            boxShadow:
              '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 32px rgba(147, 51, 234, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.16), inset 0 0 18px rgba(168, 85, 247, 0.06)',
            padding: '0.95rem 1.4rem 0.95rem 1.1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.15rem',
            textDecoration: 'none',
            pointerEvents: 'auto',
            zIndex: 15,
            cursor: 'pointer',
            transition:
              'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 240ms cubic-bezier(0.16, 1, 0.3, 1), border-color 240ms ease',
          }}
          aria-label="Let's Build Your Next Campaign"
        >
          {/* Chrome KS Monogram Badge */}
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: 'rgba(24, 17, 40, 0.7)',
              border: '1px solid rgba(168, 85, 247, 0.32)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 6px 16px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <KsLogo size={34} />
          </div>

          {/* Compact Branded Editorial Copy */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.18rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255, 255, 255, 0.55)',
              }}
            >
              <span>TIMELINE SCRUB ACTIVE</span>
              <span style={{ color: 'var(--accent)', fontSize: '0.8rem', lineHeight: 1 }}>•</span>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1.24rem',
                fontWeight: 700,
                letterSpacing: '-0.015em',
                color: '#ffffff',
                lineHeight: 1.15,
              }}
            >
              Let&apos;s Build
            </div>

            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                fontWeight: 600,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255, 255, 255, 0.68)',
              }}
            >
              YOUR NEXT CAMPAIGN
            </div>
          </div>

          {/* Circular Arrow Action Interaction */}
          <div
            className="banner-arrow-btn"
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              border: '1.5px solid rgba(192, 132, 252, 0.48)',
              backgroundColor: 'rgba(168, 85, 247, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#e9d5ff',
              flexShrink: 0,
              marginLeft: '0.35rem',
              transition: 'all 200ms ease',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'transform 200ms ease' }}
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </div>
        </a>
      </div>

      <style jsx>{`
        .kryptic-brand-banner:hover {
          transform: translateY(-2px);
          border-color: rgba(192, 132, 252, 0.5) !important;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75), 0 0 35px rgba(168, 85, 247, 0.24),
            inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
        }
        .kryptic-brand-banner:hover .banner-arrow-btn {
          background-color: rgba(168, 85, 247, 0.28) !important;
          border-color: rgba(192, 132, 252, 0.8) !important;
          color: #ffffff !important;
          box-shadow: 0 0 14px rgba(168, 85, 247, 0.5) !important;
        }
        .kryptic-brand-banner:hover .banner-arrow-btn svg {
          transform: translateX(2px);
        }

        @media (max-width: 1024px) {
          .cinematic-editorial-panel {
            width: clamp(380px, 44vw, 520px) !important;
            left: clamp(1.25rem, 3vw, 2.5rem) !important;
            padding: 1.75rem 2rem !important;
          }
          .kryptic-brand-banner {
            right: clamp(1.25rem, 3vw, 2.5rem) !important;
            bottom: clamp(1.5rem, 3vh, 2.5rem) !important;
          }
        }

        @media (max-width: 768px) {
          .cinematic-editorial-panel {
            position: absolute !important;
            left: 1rem !important;
            right: 1rem !important;
            top: auto !important;
            bottom: 1.25rem !important;
            transform: none !important;
            width: auto !important;
            max-width: 100% !important;
            border-radius: 20px !important;
            padding: 1.25rem 1.25rem !important;
            background: linear-gradient(135deg, rgba(18, 13, 30, 0.35) 0%, rgba(9, 7, 16, 0.28) 100%) !important;
            backdrop-filter: blur(8px) saturate(120%) !important;
            -webkit-backdrop-filter: blur(8px) saturate(120%) !important;
          }
          .cinematic-editorial-panel :global(h2) {
            font-size: clamp(1.4rem, 6vw, 1.85rem) !important;
            letter-spacing: -0.01em !important;
            margin-bottom: 0.65rem !important;
          }
          .cinematic-editorial-panel :global(p) {
            font-size: 0.82rem !important;
            line-height: 1.5 !important;
            margin-bottom: 0.85rem !important;
          }
          .cinematic-editorial-panel :global(.deliverables-grid) {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 0.4rem 0.6rem !important;
          }
          .kryptic-brand-banner {
            display: none !important;
          }
        }
        @media (max-width: 480px) {
          .cinematic-editorial-panel :global(.deliverables-grid) {
            grid-template-columns: 1fr !important;
            gap: 0.35rem !important;
          }
        }
      `}</style>
    </section>
  );
};


