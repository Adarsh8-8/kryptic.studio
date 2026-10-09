'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Close menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scroll while menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    onClose();
    if (href.startsWith('#')) {
      e.preventDefault();
      setTimeout(() => {
        const target = document.querySelector<HTMLElement>(href);
        if (target) {
          const lenis = (window as any).__lenis;
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.scrollTo(target, { offset: -70, duration: 1.2 });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }, 60);
    }
  };

  return (
    <div
      ref={menuRef}
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Menu"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'var(--bg-primary)',
        zIndex: 998,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '6rem 2rem 3rem 2rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '1rem',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close menu"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            padding: '0.5rem 0.75rem',
            border: '1px solid var(--border-subtle)',
            borderRadius: '1px',
            cursor: 'pointer',
          }}
        >
          [ CLOSE &times; ]
        </button>
      </div>

      <nav aria-label="Mobile Navigation">
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {NAV_LINKS.map((link, index) => (
            <li key={link.label}>
              <Link
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '1rem',
                  fontSize: 'clamp(2rem, 8vw, 3.5rem)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  style={{
                    fontSize: '1rem',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    color: 'var(--accent)',
                  }}
                >
                  0{index + 1}
                </span>
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>INQUIRIES</div>
        <a
          href={`mailto:${SITE_CONFIG.contactEmail}`}
          style={{ fontSize: '1.125rem', color: 'var(--text-primary)', fontWeight: 500 }}
        >
          {SITE_CONFIG.contactEmail}
        </a>
      </div>
    </div>
  );
};
