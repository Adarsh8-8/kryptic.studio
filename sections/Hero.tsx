'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KsLogo } from '@/components/ui/KsLogo';
import { ShinyButton } from '@/components/ui/shiny-button';
import { Navigation } from '@/components/navigation/Navigation';

export const Hero: React.FC = () => {
  const router = useRouter();
  const containerRef = useRef<HTMLElement | null>(null);
  const carPanelRef = useRef<HTMLDivElement | null>(null);
  const perfumePanelRef = useRef<HTMLDivElement | null>(null);
  const portraitPanelRef = useRef<HTMLDivElement | null>(null);
  const cinemaPanelRef = useRef<HTMLDivElement | null>(null);
  const glassCardRef = useRef<HTMLDivElement | null>(null);

  const carVideoRef = useRef<HTMLVideoElement | null>(null);
  const bottleVideoRef = useRef<HTMLVideoElement | null>(null);
  const portraitVideoRef = useRef<HTMLVideoElement | null>(null);
  const cinemaVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    let pendingX = 0;
    let pendingY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      pendingX = (e.clientX / innerWidth - 0.5) * 2; // -1 to 1
      pendingY = (e.clientY / innerHeight - 0.5) * 2; // -1 to 1

      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          const x = pendingX;
          const y = pendingY;

          // Directly update individual element transforms via refs to eliminate whole-tree style recalc
          if (carPanelRef.current) {
            carPanelRef.current.style.transform = `translate3d(${(x * -12).toFixed(2)}px, ${(y * -10).toFixed(2)}px, 0) rotateY(18deg) rotateX(10deg) rotateZ(-12deg)`;
          }
          if (perfumePanelRef.current) {
            perfumePanelRef.current.style.transform = `translate3d(${(x * -10).toFixed(2)}px, ${(y * -6).toFixed(2)}px, 0) rotateY(20deg) rotateX(-12deg) rotateZ(12deg)`;
          }
          if (portraitPanelRef.current) {
            portraitPanelRef.current.style.transform = `translate3d(${(x * 12).toFixed(2)}px, ${(y * -10).toFixed(2)}px, 0) rotateY(-20deg) rotateX(10deg) rotateZ(6deg)`;
          }
          if (cinemaPanelRef.current) {
            cinemaPanelRef.current.style.transform = `translate3d(${(x * 10).toFixed(2)}px, ${(y * -6).toFixed(2)}px, 0) rotateY(-22deg) rotateX(-14deg) rotateZ(-12deg)`;
          }
          if (glassCardRef.current) {
            glassCardRef.current.style.transform = `translate3d(${(x * 3).toFixed(2)}px, ${(y * 3).toFixed(2)}px, 0)`;
          }
          rafId = null;
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleScrollToContact = (e: React.MouseEvent) => {
    e.preventDefault();
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToExperience = (e: React.MouseEvent) => {
    e.preventDefault();
    const expSection = document.getElementById('experience');
    if (expSection) {
      expSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const playVideoFromStart = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Play request safely ignored if interrupted
        });
      }
    }
  };

  const pauseVideoAndReset = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      try {
        video.currentTime = 0.001;
      } catch {}
    }
  };

  // Touch device fallback: Tap to play/pause video (pointer: coarse only)
  const toggleVideoPlayback = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
      try {
        video.currentTime = 0.001;
      } catch {}
    }
  };

  // Cue the video to show its genuine first frame instantly without layout shift or delay
  const handleVideoLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (v.currentTime === 0) {
      try {
        v.currentTime = 0.001;
      } catch {}
    }
  };

  const handleCarMouseEnter = () => playVideoFromStart(carVideoRef);
  const handleCarMouseLeave = () => pauseVideoAndReset(carVideoRef);

  const handleBottleMouseEnter = () => playVideoFromStart(bottleVideoRef);
  const handleBottleMouseLeave = () => pauseVideoAndReset(bottleVideoRef);

  const handlePortraitMouseEnter = () => playVideoFromStart(portraitVideoRef);
  const handlePortraitMouseLeave = () => pauseVideoAndReset(portraitVideoRef);

  const handleCinemaMouseEnter = () => playVideoFromStart(cinemaVideoRef);
  const handleCinemaMouseLeave = () => pauseVideoAndReset(cinemaVideoRef);

  return (
    <section
      ref={containerRef}
      id="hero"
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        minHeight: '740px',
        maxHeight: '1160px',
        overflow: 'hidden',
        backgroundColor: '#050308',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: '1300px',
      }}
    >
      {/* Hero-Only Navigation Bar */}
      <Navigation />

      {/* 1. Deep Black & Violet Studio Stage Background with Glowing Rings & Floor Reflections */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <Image
          src="/images/hero/neon_stage.jpg"
          alt="Kryptic Studio Neon Stage"
          fill
          priority
          sizes="100vw"
          style={{
            objectFit: 'cover',
            objectPosition: 'center 46%',
            filter: 'brightness(0.96) contrast(1.06)',
          }}
        />

        {/* Perspective Coordinate Grid in deep atmosphere */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(to right, rgba(168, 85, 247, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.07) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage:
              'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 70%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 70%, transparent 100%)',
          }}
        />

        {/* Ambient Dark Vignette & Edge Shadowing */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(5, 3, 8, 0.08) 0%, rgba(5, 3, 8, 0.5) 65%, rgba(5, 3, 8, 0.96) 100%)',
          }}
        />

        {/* Top Atmosphere Dark Fade for Navigation Legibility */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '24%',
            background: 'linear-gradient(to bottom, rgba(5, 3, 8, 0.92) 0%, transparent 100%)',
          }}
        />

        {/* Bottom Wet Floor Purple Ambient Illumination */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '35%',
            background:
              'linear-gradient(to top, rgba(5, 3, 8, 0.95) 0%, rgba(5, 3, 8, 0.4) 60%, transparent 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-4%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '85%',
            height: '32%',
            background:
              'radial-gradient(ellipse at 50% 100%, rgba(147, 51, 234, 0.28) 0%, rgba(168, 85, 247, 0.12) 40%, transparent 75%)',
            filter: 'blur(35px)',
          }}
        />
      </div>

      {/* 2. Floating 3D Perspective Visual Panels (Framing Composition) */}
      <div
        className="hero-floating-panels"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          pointerEvents: 'none',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* PANEL 1: Top-Left — High-Performance Supercar with Neon Violet Lights */}
        <div
          ref={carPanelRef}
          className="hero-panel-wrapper panel-car"
          onClick={() => toggleVideoPlayback(carVideoRef)}
        >
          <div
            className="hero-panel"
            onMouseEnter={handleCarMouseEnter}
            onMouseLeave={handleCarMouseLeave}
          >
            <video
              ref={carVideoRef}
              src="/car.mp4"
              poster="/images/hero/poster-car.jpg"
              muted
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={handleVideoLoadedMetadata}
              disablePictureInPicture
              controls={false}
            />

            {/* Purple Ambient Color Treatment Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(135deg, rgba(192, 132, 252, 0.22) 0%, rgba(0, 0, 0, 0.1) 40%, rgba(5, 3, 8, 0.75) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* PANEL 2: Bottom-Left — Luxury Perfume Bottle in Dark Violet Floral Atmosphere */}
        <div
          ref={perfumePanelRef}
          className="hero-panel-wrapper panel-perfume"
          onClick={() => toggleVideoPlayback(bottleVideoRef)}
        >
          <div
            className="hero-panel"
            onMouseEnter={handleBottleMouseEnter}
            onMouseLeave={handleBottleMouseLeave}
          >
            <video
              ref={bottleVideoRef}
              src="/bottle.mp4"
              poster="/images/hero/poster-bottle.jpg"
              muted
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={handleVideoLoadedMetadata}
              disablePictureInPicture
              controls={false}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(5, 3, 8, 0.7) 0%, rgba(147, 51, 234, 0.15) 60%, transparent 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* PANEL 3: Top-Right — Chiaroscuro Editorial Beauty Portrait with Violet Illumination */}
        <div
          ref={portraitPanelRef}
          className="hero-panel-wrapper panel-portrait"
          onClick={() => toggleVideoPlayback(portraitVideoRef)}
        >
          <div
            className="hero-panel"
            onMouseEnter={handlePortraitMouseEnter}
            onMouseLeave={handlePortraitMouseLeave}
          >
            <video
              ref={portraitVideoRef}
              src="/model.mp4"
              poster="/images/hero/poster-portrait.jpg"
              muted
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={handleVideoLoadedMetadata}
              disablePictureInPicture
              controls={false}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(225deg, rgba(192, 132, 252, 0.2) 0%, rgba(0, 0, 0, 0.1) 40%, rgba(5, 3, 8, 0.7) 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* PANEL 4: Bottom-Right — Film Production Camera Rig on Night Studio Set */}
        <div
          ref={cinemaPanelRef}
          className="hero-panel-wrapper panel-production"
          onClick={() => toggleVideoPlayback(cinemaVideoRef)}
        >
          <div
            className="hero-panel"
            onMouseEnter={handleCinemaMouseEnter}
            onMouseLeave={handleCinemaMouseLeave}
          >
            <video
              ref={cinemaVideoRef}
              src="/back cinema.mp4"
              poster="/eye.webp"
              muted
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={handleVideoLoadedMetadata}
              disablePictureInPicture
              controls={false}
            />

            {/* Eye Image Idle Preview & Poster Fallback */}
            <Image
              src="/eye.webp"
              alt="Cinematic Vision Eye Preview"
              fill
              priority
              sizes="(max-width: 1024px) 220px, 340px"
              className="cinema-poster-img"
              style={{
                objectFit: 'cover',
                pointerEvents: 'none',
                transition: 'opacity 350ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(to top, rgba(5, 3, 8, 0.75) 0%, rgba(147, 51, 234, 0.15) 50%, transparent 100%)',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. Central Focal Point: Clearly Translucent Frosted Hero Glass Card */}
      <div
        className="central-brand-card-wrapper"
        style={{
          position: 'relative',
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* The Translucent Hero Banner */}
        <div
          ref={glassCardRef}
          className="central-card"
          style={{
            position: 'relative',
            width: 'clamp(320px, 34vw, 490px)',
            /* Subtle translucent violet/black glass layer (approx 22-26% opacity) */
            backgroundColor: 'rgba(8, 4, 15, 0.24)',
            backdropFilter: 'blur(8px) saturate(120%)',
            WebkitBackdropFilter: 'blur(8px) saturate(120%)',
            border: '1px solid rgba(192, 132, 252, 0.22)',
            borderRadius: '28px',
            padding: 'clamp(2.2rem, 3.8vw, 3.2rem) clamp(1.75rem, 3vw, 2.75rem)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow:
              '0 30px 70px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(168, 85, 247, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.2), inset 0 0 20px rgba(168, 85, 247, 0.05)',
            transform: 'translate3d(0, 0, 0)',
            transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            pointerEvents: 'auto',
          }}
        >
          {/* Top-Right Refined Decorative Dots */}
          <div
            style={{
              position: 'absolute',
              top: '1.4rem',
              right: '1.6rem',
              display: 'flex',
              gap: '4px',
              opacity: 0.7,
            }}
            aria-hidden="true"
          >
            <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#ffffff' }} />
            <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#ffffff' }} />
            <span style={{ width: '3px', height: '3px', borderRadius: '50%', backgroundColor: '#ffffff' }} />
          </div>

          {/* Refined Advertising-Agency Top Descriptor */}
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.66rem',
              fontWeight: 600,
              letterSpacing: '0.3em',
              color: 'rgba(255, 255, 255, 0.85)',
              textTransform: 'uppercase',
              marginBottom: '1rem',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
            }}
          >
            AN ADVERTISING AGENCY
          </div>

          {/* Authentic Brushed Chrome Monogram from Image 3 */}
          <div
            style={{
              marginBottom: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'drop-shadow(0 4px 16px rgba(168, 85, 247, 0.35))',
            }}
          >
            <KsLogo size={64} />
          </div>

          {/* Typography: kryptic.Studio */}
          <h1
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'center',
              fontSize: 'clamp(2.2rem, 3.4vw, 3.4rem)',
              fontWeight: 600,
              letterSpacing: '-0.025em',
              color: '#ffffff',
              lineHeight: 1.05,
              marginBottom: '0.85rem',
              textShadow: '0 2px 16px rgba(0, 0, 0, 0.85), 0 0 24px rgba(0, 0, 0, 0.5)',
            }}
          >
            <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>kryptic</span>
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 600,
                fontSize: 'clamp(2.4rem, 3.6vw, 3.7rem)',
                letterSpacing: '0.01em',
                marginLeft: '0.12rem',
                color: '#f8fafc',
              }}
            >
              .Studio
            </span>
          </h1>

          {/* Slogan: Ideas That Make Products Impossible to Ignore. */}
          <p
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(0.95rem, 1.15vw, 1.12rem)',
              fontWeight: 400,
              lineHeight: 1.5,
              color: 'rgba(255, 255, 255, 0.92)',
              maxWidth: '32ch',
              margin: '0 0 1.9rem',
              letterSpacing: '-0.01em',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.85)',
            }}
          >
            Ideas That Make Products
            <br />
            Impossible to Ignore.
          </p>

          {/* Primary CTA: "Let's Create" */}
          <ShinyButton onClick={() => router.push('/book')}>
            Let&apos;s Create &rarr;
          </ShinyButton>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 1024px) {
          .panel-car {
            left: 3% !important;
            top: 20% !important;
            width: 220px !important;
          }
          .panel-portrait {
            right: 3% !important;
            top: 18% !important;
            width: 220px !important;
          }
          .panel-perfume {
            left: 5% !important;
            bottom: 8% !important;
            width: 180px !important;
          }
          .panel-production {
            right: 5% !important;
            bottom: 8% !important;
            width: 200px !important;
          }
        }
        @media (max-width: 768px) {
          .hero-floating-panels {
            opacity: 0.35 !important;
            pointer-events: none !important;
          }
          .panel-car {
            left: -15% !important;
            top: 15% !important;
            width: 180px !important;
          }
          .panel-portrait {
            right: -15% !important;
            top: 15% !important;
            width: 180px !important;
          }
          .panel-perfume {
            left: -10% !important;
            bottom: 5% !important;
            width: 150px !important;
          }
          .panel-production {
            right: -10% !important;
            bottom: 5% !important;
            width: 150px !important;
          }
          .central-card {
            width: min(92vw, 400px) !important;
            padding: 2.2rem 1.5rem !important;
          }
        }
      `}</style>
    </section>
  );
};
