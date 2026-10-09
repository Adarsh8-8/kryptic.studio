'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { GlowCard } from '@/components/ui/spotlight-card';
import { gsap } from '@/lib/gsap';

interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  bullets: string[];
  href: string;
}

const services: ServiceItem[] = [
  {
    id: 'ai-advertising',
    number: '01',
    title: 'AI Advertising',
    description: 'High-fidelity generative films that turn products into culture.',
    bullets: ['AI Ad Films', 'Product Storytelling', 'Concept to Commercial'],
    href: '#contact',
  },
  {
    id: 'product-films',
    number: '02',
    title: 'Product Films',
    description: 'Cinematic brand and hardware reveals with emotion and precision.',
    bullets: ['Hero Launch Films', 'Product Showcases', 'Macro Cinematography'],
    href: '#contact',
  },
  {
    id: '3d-cgi',
    number: '03',
    title: '3D / CGI',
    description: 'Photoreal 3D worlds and simulations that elevate your visual identity.',
    bullets: ['3D Rendering', 'CGI & VFX', 'Product Visualization'],
    href: '#contact',
  },
  {
    id: 'social-campaigns',
    number: '04',
    title: 'Social Campaigns',
    description: 'Scroll-stopping content designed for speed and retention.',
    bullets: ['Short-form Videos', 'Hook-driven Concepts', 'Platform-optimized Assets'],
    href: '#contact',
  },
  {
    id: 'brand-visuals',
    number: '05',
    title: 'Brand Visuals',
    description: 'A cohesive visual language across every touchpoint.',
    bullets: ['Brand Identity', 'Key Visuals', 'Multi-channel Asset Kits'],
    href: '#contact',
  },
  {
    id: 'creative-direction',
    number: '06',
    title: 'Creative Direction',
    description: 'From concept to final delivery with a distinct aesthetic and narrative.',
    bullets: ['Visual Strategy', 'Storytelling', 'Art Direction'],
    href: '#contact',
  },
];

export const ServicesGrid: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return;

    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const cards = sectionRef.current.querySelectorAll<HTMLElement>('.service-card-wrapper');
    if (cards.length > 0) {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          {
            opacity: 0,
            y: 28,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: index * 0.06,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });
    }
  }, []);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="scroll-mt-28 relative w-full py-20 md:py-24 lg:py-28 overflow-hidden"
      style={{
        scrollMarginTop: '7rem',
        padding: 'clamp(5rem, 8vh, 7rem) 0',
        backgroundColor: 'var(--bg-primary, #050308)',
        position: 'relative',
      }}
    >
      {/* Ambient Atmospheric Side Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 45% 35% at 5% 45%, rgba(147, 51, 234, 0.08) 0%, transparent 70%),
            radial-gradient(ellipse 45% 35% at 95% 45%, rgba(168, 85, 247, 0.08) 0%, transparent 70%),
            radial-gradient(ellipse 50% 25% at 50% 15%, rgba(192, 132, 252, 0.04) 0%, transparent 70%)
          `,
        }}
      />

      <div
        className="relative z-10 max-w-[1400px] mx-auto px-5 md:px-8"
        style={{
          maxWidth: '1400px',
          marginLeft: 'auto',
          marginRight: 'auto',
          paddingLeft: 'clamp(1.25rem, 3.5vw, 2.5rem)',
          paddingRight: 'clamp(1.25rem, 3.5vw, 2.5rem)',
        }}
      >
        {/* Header Block (Centered) */}
        <div className="text-center flex flex-col items-center justify-center">
          {/* Eyebrow */}
          <div
            className="text-xs md:text-sm tracking-[0.3em] uppercase font-bold"
            style={{
              fontFamily: 'var(--font-mono, "Space Mono", monospace)',
              fontSize: 'clamp(0.72rem, 1vw, 0.825rem)',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: 'var(--accent-light, #c084fc)',
              fontWeight: 700,
            }}
          >
            OUR CAPABILITIES
          </div>

          {/* Section Heading: "What We Do" */}
          <h2
            className="mt-3 text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight"
            style={{
              fontFamily: 'var(--font-display, "Syne", sans-serif)',
              fontSize: 'clamp(2.75rem, 5.5vw, 4.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 1.05,
              marginTop: '0.75rem',
            }}
          >
            <span style={{ color: '#ffffff' }}>What </span>
            <span
              style={{
                background: 'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 75%, #7e22ce 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'inline-block',
              }}
            >
              We Do
            </span>
          </h2>

          {/* Subtitle */}
          <p
            className="mt-4 text-base md:text-lg max-w-2xl text-center"
            style={{
              fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
              fontSize: 'clamp(0.975rem, 1.2vw, 1.125rem)',
              color: 'rgba(255, 255, 255, 0.65)',
              maxWidth: '42rem',
              margin: '0.9rem auto 0 auto',
              lineHeight: 1.55,
            }}
          >
            End-to-end creative solutions to make your brand impossible to ignore.
          </p>
        </div>

        {/* 3x2 Grid */}
        <div
          className="services-grid-container mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6"
          style={{
            marginTop: 'clamp(2.25rem, 4vh, 3.25rem)',
          }}
        >
          {services.map((service, index) => {
            const isTopRow = index < 3;

            return (
              <div
                key={service.id}
                className="service-card-wrapper w-full h-full"
              >
                <article
                  className="service-card-article group relative w-full h-full rounded-2xl flex flex-col justify-between transition-all duration-300"
                  style={{
                    minHeight: '305px',
                    height: '100%',
                    borderRadius: '16px',
                  }}
                >
                  <GlowCard
                    glowColor="purple"
                    customSize={true}
                    className="w-full h-full !p-6 !gap-0 !rounded-2xl !grid-rows-none flex flex-col justify-between service-glow-card"
                  >
                    {/* Atmospheric Corner Glow
                        - Top row (01, 02, 03): Top-right corner
                        - Bottom row (04, 05, 06): Bottom-left corner
                    */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden z-0"
                      style={{ borderRadius: '16px' }}
                    >
                      {isTopRow ? (
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: '240px',
                            height: '240px',
                            background:
                              'radial-gradient(circle at top right, rgba(168, 85, 247, 0.38) 0%, rgba(147, 51, 234, 0.14) 40%, transparent 72%)',
                            pointerEvents: 'none',
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            width: '240px',
                            height: '240px',
                            background:
                              'radial-gradient(circle at bottom left, rgba(168, 85, 247, 0.38) 0%, rgba(147, 51, 234, 0.14) 40%, transparent 72%)',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                    </div>

                    {/* Card Content (z-10 sits safely above corner glow) */}
                    <div
                      className="relative z-10 flex flex-col justify-between h-full"
                      style={{
                        position: 'relative',
                        zIndex: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '100%',
                      }}
                    >
                      {/* Top Header & Copy */}
                      <div>
                        {/* Number */}
                        <div
                          className="font-mono text-2xl font-bold"
                          style={{
                            fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                            fontSize: '1.5rem',
                            fontWeight: 700,
                            color: 'var(--accent-light, #c084fc)',
                            lineHeight: 1,
                          }}
                        >
                          {service.number}
                        </div>

                        {/* Title */}
                        <h3
                          className="font-display text-xl md:text-2xl font-extrabold text-white mt-2 tracking-tight"
                          style={{
                            fontFamily: 'var(--font-display, "Syne", sans-serif)',
                            fontSize: 'clamp(1.35rem, 1.6vw, 1.65rem)',
                            fontWeight: 800,
                            color: '#ffffff',
                            letterSpacing: '-0.025em',
                            lineHeight: 1.15,
                            marginTop: '0.5rem',
                          }}
                        >
                          {service.title}
                        </h3>

                        {/* Description */}
                        <p
                          className="text-sm md:text-base text-white/60 mt-2 max-w-[88%]"
                          style={{
                            fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)',
                            fontSize: '0.925rem',
                            color: 'rgba(255, 255, 255, 0.62)',
                            lineHeight: 1.48,
                            marginTop: '0.55rem',
                            maxWidth: '92%',
                          }}
                        >
                          {service.description}
                        </p>
                      </div>

                      {/* Divider & Footer Row */}
                      <div
                        className="mt-5 pt-4 border-t border-white/10 flex items-end justify-between gap-3"
                        style={{
                          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                          marginTop: '1.25rem',
                          paddingTop: '1rem',
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                        }}
                      >
                        {/* Bullets */}
                        <ul
                          className="space-y-1 text-sm font-mono text-white/70"
                          style={{
                            listStyle: 'none',
                            padding: 0,
                            margin: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.35rem',
                          }}
                        >
                          {service.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-center text-xs md:text-sm"
                              style={{
                                fontFamily: 'var(--font-mono, "Space Mono", monospace)',
                                fontSize: '0.78rem',
                                color: 'rgba(255, 255, 255, 0.72)',
                                display: 'flex',
                                alignItems: 'center',
                                letterSpacing: '0.01em',
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  width: '4px',
                                  height: '4px',
                                  borderRadius: '50%',
                                  backgroundColor: 'var(--accent-light, #c084fc)',
                                  boxShadow: '0 0 6px rgba(168, 85, 247, 0.8)',
                                  display: 'inline-block',
                                  marginRight: '0.55rem',
                                  flexShrink: 0,
                                }}
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Circular Arrow Button / Link */}
                        <a
                          href={service.href}
                          onClick={(e) => handleSmoothScroll(e, service.href)}
                          aria-label={`Learn more about ${service.title}`}
                          className="service-arrow-btn relative flex items-center justify-center rounded-full transition-all duration-200"
                          style={{
                            width: '44px',
                            height: '44px',
                            minWidth: '44px',
                            minHeight: '44px',
                            borderRadius: '50%',
                            border: '1px solid rgba(168, 85, 247, 0.65)',
                            backgroundColor: 'transparent',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textDecoration: 'none',
                            flexShrink: 0,
                            transition: 'all 200ms ease',
                          }}
                        >
                          <ArrowRight
                            size={20}
                            className="arrow-icon transition-transform duration-200"
                          />
                        </a>
                      </div>
                    </div>
                  </GlowCard>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scoped CSS for Grid Responsiveness, Card Polish, and Micro-interactions */}
      <style jsx>{`
        .services-grid-container {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem;
        }

        :global(.service-glow-card) {
          background-color: rgba(9, 6, 15, 0.78) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 16px !important;
          padding: 1.5rem !important;
          box-shadow: 0 14px 34px -10px rgba(0, 0, 0, 0.85),
                      0 0 20px -8px rgba(147, 51, 234, 0.12) !important;
          transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1),
                      border-color 300ms ease,
                      box-shadow 300ms ease !important;
          min-height: 310px;
          height: 100%;
        }

        :global(.service-glow-card:hover) {
          transform: translateY(-4px);
          border-color: rgba(192, 132, 252, 0.35) !important;
          box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.95),
                      0 0 28px rgba(168, 85, 247, 0.22) !important;
        }

        :global(.service-arrow-btn:hover) {
          background-color: rgba(168, 85, 247, 0.22) !important;
          border-color: #c084fc !important;
          box-shadow: 0 0 18px rgba(168, 85, 247, 0.45) !important;
        }

        :global(.service-arrow-btn:hover .arrow-icon) {
          transform: translateX(3px);
        }

        @media (max-width: 1100px) {
          .services-grid-container {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.25rem;
          }
        }

        @media (max-width: 680px) {
          .services-grid-container {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          :global(.service-glow-card),
          :global(.service-arrow-btn),
          :global(.arrow-icon) {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};
