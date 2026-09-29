'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { SITE_CONFIG, NAV_LINKS } from '@/lib/constants';
import { animateNavScrolled } from '@/animations/navigation';
import { MobileMenu } from './MobileMenu';

export const Navigation: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 40;
      if (scrolled !== isScrolled) {
        setIsScrolled(scrolled);
        if (headerRef.current) {
          animateNavScrolled(headerRef.current, scrolled);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isScrolled]);

  return (
    <>
      <header
        ref={headerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: 'var(--header-height)',
          zIndex: 999,
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'rgba(6, 6, 8, 0)',
          borderBottom: '1px solid rgba(255, 255, 255, 0)',
          transition: 'border-bottom-color 300ms ease, background-color 300ms ease',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          {/* Logo / Studio Mark */}
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: 'var(--text-primary)',
            }}
            aria-label="Kryptic Studio Home"
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 10px var(--accent-glow)',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.05rem',
                letterSpacing: '0.14em',
              }}
            >
              {SITE_CONFIG.name}
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '3rem',
            }}
            className="desktop-nav"
            aria-label="Main Navigation"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: 'var(--text-secondary)',
                  position: 'relative',
                  padding: '0.25rem 0',
                  transition: 'color 200ms ease',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-nav-toggle"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'flex-end',
              gap: '6px',
              width: '44px',
              height: '44px',
              padding: '10px 8px',
              cursor: 'pointer',
              zIndex: 1000,
            }}
          >
            <span
              style={{
                display: 'block',
                width: '26px',
                height: '1.5px',
                backgroundColor: 'var(--text-primary)',
                transition: 'transform 300ms ease',
                transform: mobileMenuOpen ? 'rotate(45deg) translate(5px, 6px)' : 'none',
              }}
            />
            <span
              style={{
                display: 'block',
                width: '18px',
                height: '1.5px',
                backgroundColor: 'var(--accent-light)',
                transition: 'opacity 250ms ease',
                opacity: mobileMenuOpen ? 0 : 1,
              }}
            />
            <span
              style={{
                display: 'block',
                width: '26px',
                height: '1.5px',
                backgroundColor: 'var(--text-primary)',
                transition: 'transform 300ms ease',
                transform: mobileMenuOpen ? 'rotate(-45deg) translate(5px, -6px)' : 'none',
              }}
            />
          </button>
        </div>

        <style jsx>{`
          @media (min-width: 768px) {
            .desktop-nav {
              display: flex !important;
            }
            .mobile-nav-toggle {
              display: none !important;
            }
          }
        `}</style>
      </header>

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};
