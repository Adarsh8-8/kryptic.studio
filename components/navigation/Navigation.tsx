'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { KsLogo } from '@/components/ui/KsLogo';
import { MobileMenu } from './MobileMenu';

export const Navigation: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 40;
      setIsScrolled(scrolled);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Work', href: '#experience' },
    { label: 'Services', href: '#services' },
    { label: 'Process', href: '#process' },
    { label: 'About', href: '#about' },
  ];

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector<HTMLElement>(href);
      if (target) {
        const lenis = (window as any).__lenis;
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(target, { offset: -80, duration: 1.2 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        style={{
          position: 'absolute',
          top: '1.25rem',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(1240px, calc(100% - 2.5rem))',
          zIndex: 100,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '0.55rem 0.85rem 0.55rem 1.25rem',
            backgroundColor: isScrolled
              ? 'rgba(10, 8, 16, 0.92)'
              : 'rgba(14, 10, 22, 0.72)',
            backdropFilter: 'blur(24px) saturate(150%)',
            WebkitBackdropFilter: 'blur(24px) saturate(150%)',
            border: isScrolled
              ? '1px solid rgba(255, 255, 255, 0.14)'
              : '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '9999px',
            boxShadow: isScrolled
              ? '0 18px 45px rgba(0, 0, 0, 0.85), 0 0 25px rgba(147, 51, 234, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.18)'
              : '0 14px 40px rgba(0, 0, 0, 0.65), 0 0 20px rgba(147, 51, 234, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
            transition: 'all 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            pointerEvents: 'auto',
          }}
        >
          {/* Left Brand Identity: KS Chrome Emblem + kryptic.Studio */}
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.7rem',
              color: 'var(--text-primary)',
              textDecoration: 'none',
            }}
            aria-label="Kryptic Studio Home"
          >
            <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <KsLogo size={28} />
            </div>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                fontSize: '1.05rem',
                letterSpacing: '-0.02em',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'baseline',
              }}
            >
              kryptic
              <span
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontWeight: 600,
                  fontSize: '1.2rem',
                  letterSpacing: '0.01em',
                  marginLeft: '0.08rem',
                  color: '#f8fafc',
                }}
              >
                .Studio
              </span>
            </span>
          </Link>

          {/* Center Navigation Links (Desktop) with Refined Hover States */}
          <nav
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '2.5rem',
            }}
            className="desktop-nav-menu"
            aria-label="Main Navigation"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleSmoothScroll(e, link.href)}
                className="nav-link-refined"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  letterSpacing: '0.01em',
                  color: 'rgba(255, 255, 255, 0.72)',
                  textDecoration: 'none',
                  position: 'relative',
                  padding: '0.35rem 0',
                  transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <span className="nav-link-text">{link.label}</span>
                <span className="nav-link-underline" />
              </a>
            ))}
          </nav>

          {/* Right Area: Clock & Let's Talk CTA */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.7rem',
            }}
          >
            {/* Clock/Status Icon Button (Desktop) */}
            <div
              className="desktop-tool-btn"
              title="Studio Operations Active"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: 'transparent',
                color: 'rgba(255, 255, 255, 0.55)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>

            {/* Prominent Illuminated Violet "Let's Talk" CTA Button with Arrow */}
            <Link
              href="/book"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.48rem 0.55rem 0.48rem 1.25rem',
                borderRadius: '9999px',
                background: 'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #9333ea 75%, #7e22ce 100%)',
                color: '#0e0416',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.01em',
                textDecoration: 'none',
                boxShadow: '0 0 24px rgba(168, 85, 247, 0.6), 0 0 8px rgba(192, 132, 252, 0.8), 0 4px 14px rgba(0, 0, 0, 0.5)',
                transition: 'transform 200ms ease, box-shadow 200ms ease',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px) scale(1.02)';
                (e.currentTarget as HTMLElement).style.boxShadow =
                  '0 0 32px rgba(168, 85, 247, 0.8), 0 0 12px rgba(192, 132, 252, 0.95), 0 6px 18px rgba(0, 0, 0, 0.6)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = 'translateY(0) scale(1)';
                (e.currentTarget as HTMLElement).style.boxShadow =
                  '0 0 24px rgba(168, 85, 247, 0.6), 0 0 8px rgba(192, 132, 252, 0.8), 0 4px 14px rgba(0, 0, 0, 0.5)';
              }}
            >
              <span>Let&apos;s Talk</span>
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#0e0416',
                  color: '#e9d5ff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  flexShrink: 0,
                }}
              >
                &rarr;
              </span>
            </Link>

            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-nav-toggle-btn"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#ffffff',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {mobileMenuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="4" y1="8" x2="20" y2="8" />
                    <line x1="4" y1="16" x2="20" y2="16" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        <style jsx>{`
          .nav-link-refined {
            display: inline-flex;
            flex-direction: column;
            align-items: center;
          }
          .nav-link-refined .nav-link-text {
            transition: all 240ms cubic-bezier(0.16, 1, 0.3, 1);
          }
          .nav-link-refined .nav-link-underline {
            position: absolute;
            bottom: -2px;
            left: 50%;
            transform: translateX(-50%);
            width: 0%;
            height: 1.5px;
            background: linear-gradient(90deg, transparent, #c084fc, transparent);
            border-radius: 9999px;
            transition: width 260ms cubic-bezier(0.16, 1, 0.3, 1);
          }
          .nav-link-refined:hover .nav-link-text {
            color: #ffffff !important;
            letter-spacing: 0.04em !important;
            text-shadow: 0 0 12px rgba(192, 132, 252, 0.55);
          }
          .nav-link-refined:hover .nav-link-underline {
            width: 100%;
          }
          @media (min-width: 860px) {
            .desktop-nav-menu {
              display: flex !important;
            }
            .desktop-tool-btn {
              display: flex !important;
            }
            .mobile-nav-toggle-btn {
              display: none !important;
            }
          }
          @media (max-width: 859px) {
            .desktop-nav-menu {
              display: none !important;
            }
            .desktop-tool-btn {
              display: none !important;
            }
            .mobile-nav-toggle-btn {
              display: flex !important;
            }
          }
          @media (max-width: 480px) {
            header {
              width: calc(100% - 1.25rem) !important;
              top: 0.75rem !important;
            }
          }
        `}</style>
      </header>

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};
