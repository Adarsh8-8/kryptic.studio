'use client';

import React, { useEffect, useRef } from 'react';
import { setupScrollReveal } from '@/animations/reveal';

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (sectionRef.current) {
      const items = sectionRef.current.querySelectorAll<HTMLElement>('.about-manifesto-item');
      setupScrollReveal(items);
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      style={{
        padding: 'clamp(4.5rem, 7vw, 7.5rem) 0',
        backgroundColor: 'var(--bg-primary)',
        position: 'relative',
        borderTop: '1px solid var(--border-subtle)',
        scrollMarginTop: '80px',
      }}
    >
      <div className="container">
        {/* WHY CHOOSE US Section */}
        <div>
          {/* Eyebrow with hairline rule */}
          <div
            className="about-manifesto-item"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '2.5rem',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--accent-light)',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '6px',
                  backgroundColor: 'var(--accent-light)',
                }}
              />
              WHY CHOOSE US
            </div>
            <div
              style={{
                flex: 1,
                height: '1px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              }}
            />
          </div>

          {/* Headline & 2 Supporting Paragraph Columns */}
          <div
            className="about-manifesto-item why-choose-header-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 0.9fr 0.9fr',
              gap: 'clamp(2rem, 3.5vw, 3.5rem)',
              alignItems: 'flex-start',
              marginBottom: 'clamp(2.5rem, 4vw, 3.5rem)',
            }}
          >
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.95rem, 3vw, 3.1rem)',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
                color: '#ffffff',
                margin: 0,
              }}
            >
              We Don&apos;t Make<br />
              Noise. We Create<br />
              <span style={{ color: 'var(--accent-light)' }}>Monuments.</span>
            </h3>

            <div>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.885rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                Kryptic.studio is an independent creative production house founded on a
                singular conviction: contemporary advertising has become homogenized, and the
                brands that endure will be those that command respect through visual excellence.
              </p>
            </div>

            <div>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.885rem',
                  lineHeight: 1.7,
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                By fusing traditional cinematic discipline with generative diffusion models and
                spatial CGI pipelines, we dismantle the compromise between radical conceptual
                ambition and rapid commercial execution.
              </p>
            </div>
          </div>

          {/* 4 Feature Cards Grid */}
          <div
            className="about-manifesto-item why-choose-cards-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1.25rem',
            }}
          >
            {/* Card 1: Cinematic Thinking */}
            <div
              className="why-choose-card"
              style={{
                backgroundColor: 'rgba(10, 7, 16, 0.72)',
                backgroundImage: 'linear-gradient(180deg, rgba(22, 16, 32, 0.5) 0%, rgba(10, 7, 16, 0.85) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.65rem 1.45rem 2rem',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
            >
              {/* Card Top: Icon Badge + Dash */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    border: '1px solid rgba(168, 85, 247, 0.28)',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="8.5" cy="12" r="5.5" stroke="#c084fc" strokeWidth="1.6" />
                    <circle cx="15.5" cy="12" r="5.5" stroke="#c084fc" strokeWidth="1.6" />
                  </svg>
                </div>
                <div
                  style={{
                    width: '24px',
                    height: '1.5px',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    borderRadius: '1px',
                  }}
                />
              </div>

              {/* Title & Description */}
              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.15rem, 1.25vw, 1.35rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.15,
                  color: '#ffffff',
                  marginTop: '1.65rem',
                  marginBottom: '0.65rem',
                }}
              >
                Cinematic<br />Thinking
              </h4>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  margin: 0,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                Story-led production with a cinematic mindset, crafted for modern audiences.
              </p>

              {/* Bottom Curved Arc Accent */}
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 0 0 0',
                  height: '80px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 260 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 50 80 C 130 80, 195 65, 260 20"
                    stroke="url(#glow-curve-1)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 50 80 C 130 80, 195 65, 260 20 L 260 80 Z"
                    fill="url(#glow-fill-1)"
                    opacity="0.14"
                  />
                  <defs>
                    <linearGradient id="glow-curve-1" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
                      <stop offset="45%" stopColor="#a855f7" stopOpacity="0.45" />
                      <stop offset="85%" stopColor="#c084fc" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.4" />
                    </linearGradient>
                    <linearGradient id="glow-fill-1" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
                      <stop offset="65%" stopColor="#9333ea" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Card 2: AI-Native Production */}
            <div
              className="why-choose-card"
              style={{
                backgroundColor: 'rgba(10, 7, 16, 0.72)',
                backgroundImage: 'linear-gradient(180deg, rgba(22, 16, 32, 0.5) 0%, rgba(10, 7, 16, 0.85) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.65rem 1.45rem 2rem',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
            >
              {/* Card Top: Icon Badge + Dash */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    border: '1px solid rgba(168, 85, 247, 0.28)',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <line x1="4" y1="7" x2="20" y2="7" stroke="#c084fc" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="8" cy="7" r="2.2" fill="#c084fc" />
                    <line x1="4" y1="12" x2="20" y2="12" stroke="#c084fc" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="16" cy="12" r="2.2" fill="#c084fc" />
                    <line x1="4" y1="17" x2="20" y2="17" stroke="#c084fc" strokeWidth="1.6" strokeLinecap="round" />
                    <circle cx="6" cy="17" r="2.2" fill="#c084fc" />
                  </svg>
                </div>
                <div
                  style={{
                    width: '24px',
                    height: '1.5px',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    borderRadius: '1px',
                  }}
                />
              </div>

              {/* Title & Description */}
              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.15rem, 1.25vw, 1.35rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.15,
                  color: '#ffffff',
                  marginTop: '1.65rem',
                  marginBottom: '0.65rem',
                }}
              >
                AI-Native<br />Production
              </h4>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  margin: 0,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                Modern workflows with generative tools, built for speed and creative freedom.
              </p>

              {/* Bottom Diagonal Beam Accent */}
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 0 0 0',
                  height: '80px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 260 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 75 L 260 35"
                    stroke="url(#glow-beam-2)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 0 75 L 260 35 L 260 80 L 0 80 Z"
                    fill="url(#glow-fill-2)"
                    opacity="0.12"
                  />
                  <defs>
                    <linearGradient id="glow-beam-2" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
                      <stop offset="45%" stopColor="#c084fc" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity="0.15" />
                    </linearGradient>
                    <linearGradient id="glow-fill-2" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.08" />
                      <stop offset="60%" stopColor="#9333ea" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Card 3: Visual Precision */}
            <div
              className="why-choose-card"
              style={{
                backgroundColor: 'rgba(10, 7, 16, 0.72)',
                backgroundImage: 'linear-gradient(180deg, rgba(22, 16, 32, 0.5) 0%, rgba(10, 7, 16, 0.85) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.65rem 1.45rem 2rem',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
            >
              {/* Card Top: Icon Badge + Dash */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    border: '1px solid rgba(168, 85, 247, 0.28)',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="4.5" y="4.5" width="15" height="15" rx="3" stroke="#c084fc" strokeWidth="1.6" />
                    <circle cx="12" cy="12" r="2.2" fill="#c084fc" />
                  </svg>
                </div>
                <div
                  style={{
                    width: '24px',
                    height: '1.5px',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    borderRadius: '1px',
                  }}
                />
              </div>

              {/* Title & Description */}
              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.15rem, 1.25vw, 1.35rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.15,
                  color: '#ffffff',
                  marginTop: '1.65rem',
                  marginBottom: '0.65rem',
                }}
              >
                Visual<br />Precision
              </h4>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  margin: 0,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                Meticulous attention to light, motion, and detail in every frame.
              </p>

              {/* Bottom Curved Arc Accent */}
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 0 0 0',
                  height: '80px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 260 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 50 80 C 130 80, 195 65, 260 20"
                    stroke="url(#glow-curve-3)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 50 80 C 130 80, 195 65, 260 20 L 260 80 Z"
                    fill="url(#glow-fill-3)"
                    opacity="0.14"
                  />
                  <defs>
                    <linearGradient id="glow-curve-3" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
                      <stop offset="45%" stopColor="#a855f7" stopOpacity="0.45" />
                      <stop offset="85%" stopColor="#c084fc" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.4" />
                    </linearGradient>
                    <linearGradient id="glow-fill-3" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
                      <stop offset="65%" stopColor="#9333ea" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Card 4: Built for Modern Brands */}
            <div
              className="why-choose-card"
              style={{
                backgroundColor: 'rgba(10, 7, 16, 0.72)',
                backgroundImage: 'linear-gradient(180deg, rgba(22, 16, 32, 0.5) 0%, rgba(10, 7, 16, 0.85) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '1.65rem 1.45rem 2rem',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
            >
              {/* Card Top: Icon Badge + Dash */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                }}
              >
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    border: '1px solid rgba(168, 85, 247, 0.28)',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="4" y="4" width="11" height="11" rx="2" stroke="#c084fc" strokeWidth="1.6" />
                    <rect x="9" y="9" width="11" height="11" rx="2" stroke="#c084fc" strokeWidth="1.6" />
                  </svg>
                </div>
                <div
                  style={{
                    width: '24px',
                    height: '1.5px',
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    borderRadius: '1px',
                  }}
                />
              </div>

              {/* Title & Description */}
              <h4
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.15rem, 1.25vw, 1.35rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.15,
                  color: '#ffffff',
                  marginTop: '1.65rem',
                  marginBottom: '0.65rem',
                }}
              >
                Built for<br />Modern Brands
              </h4>
              <p
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  margin: 0,
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                Content that resonates culturally and performs across platforms.
              </p>

              {/* Bottom Diagonal Beam Accent */}
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto 0 0 0',
                  height: '80px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 260 80"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 0 75 L 260 35"
                    stroke="url(#glow-beam-4)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M 0 75 L 260 35 L 260 80 L 0 80 Z"
                    fill="url(#glow-fill-4)"
                    opacity="0.12"
                  />
                  <defs>
                    <linearGradient id="glow-beam-4" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
                      <stop offset="45%" stopColor="#c084fc" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity="0.15" />
                    </linearGradient>
                    <linearGradient id="glow-fill-4" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.08" />
                      <stop offset="60%" stopColor="#9333ea" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#c084fc" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .why-choose-card {
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                      border-color 0.35s ease,
                      box-shadow 0.35s ease;
        }
        .why-choose-card:hover {
          transform: translateY(-3px);
          border-color: rgba(168, 85, 247, 0.35) !important;
          box-shadow: 0 12px 28px -8px rgba(168, 85, 247, 0.2);
        }
        @media (max-width: 1024px) {
          .why-choose-header-grid {
            grid-template-columns: 1fr !important;
            gap: 1.75rem !important;
          }
          .why-choose-cards-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 1.25rem !important;
          }
        }
        @media (max-width: 640px) {
          .why-choose-cards-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
