'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { SITE_CONFIG, NAV_LINKS } from '@/lib/constants';
import { KsLogo } from '@/components/ui/KsLogo';

const MessageModal = dynamic(() => import('@/components/contact/MessageModal'), {
  ssr: false,
});

interface SocialLink {
  name: string;
  url: string;
  ariaLabel: string;
  icon: React.ReactNode;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/krypticstudio.co/?utm_source=ig_web_button_share_sheet',
    ariaLabel: 'Follow Kryptic Studio on Instagram',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    url: 'https://facebook.com/krypticstudio',
    ariaLabel: 'Follow Kryptic Studio on Facebook',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: 'Discord',
    url: 'https://discord.gg/krypticstudio',
    ariaLabel: 'Join Kryptic Studio Discord Server',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
  {
    name: 'Email / Direct',
    url: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.contactEmail)}`,
    ariaLabel: 'Compose email to Kryptic Studio in Gmail',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    name: 'X',
    url: 'https://x.com/KrypticStudio1?s=20',
    ariaLabel: 'Follow Kryptic Studio on X',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const commissionPillRef = useRef<HTMLButtonElement>(null);

  return (
    <footer
      id="about"
      style={{
        backgroundColor: '#08050e',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        padding: '5rem 0 3.5rem 0',
        position: 'relative',
        scrollMarginTop: '80px',
      }}
    >
      <div className="container">
        {/* Main Footer Columns */}
        <div
          className="footer-main-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.8fr) minmax(0, 1fr) minmax(0, 1.1fr)',
            gap: 'clamp(2rem, 4vw, 4.5rem)',
            marginBottom: '4.5rem',
          }}
        >
          {/* Brand Col */}
          <div className="footer-col-brand">
            <Link
              href="/"
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1.25rem',
              }}
            >
              <KsLogo size={32} />
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.35rem',
                  letterSpacing: '-0.02em',
                  color: '#ffffff',
                }}
              >
                kryptic.Studio
              </span>
            </Link>

            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontWeight: 500,
                fontSize: '0.925rem',
                color: '#d4d4d8',
                marginBottom: '0.5rem',
                lineHeight: 1.5,
              }}
            >
              Advertising Built for the Modern World.
            </div>

            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                lineHeight: 1.65,
                maxWidth: '34ch',
              }}
            >
              High-end commercial production, cinematic neural synthesis, and procedural visual
              systems.
            </p>
          </div>

          {/* Navigation Links Col */}
          <div className="footer-col-nav">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#c084fc',
                marginBottom: '1.35rem',
              }}
            >
              NAVIGATION
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="footer-nav-link"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                    transition: 'all 200ms ease',
                  }}
                >
                  {link.label.charAt(0) + link.label.slice(1).toLowerCase()}
                </Link>
              ))}
            </div>
          </div>

          {/* Social Links Col */}
          <div className="footer-col-social">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#c084fc',
                marginBottom: '1.35rem',
              }}
            >
              SOCIAL
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.ariaLabel}
                  className="footer-social-row"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    textDecoration: 'none',
                    color: 'var(--text-secondary)',
                    transition: 'all 200ms ease',
                  }}
                >
                  <span
                    className="footer-social-icon-badge"
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#c084fc',
                      transition: 'all 200ms ease',
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </span>
                  <span
                    className="footer-social-text"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.88rem',
                      transition: 'all 200ms ease',
                    }}
                  >
                    {item.name}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Commissions Col */}
          <div className="footer-col-direct">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.74rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#c084fc',
                marginBottom: '1.35rem',
              }}
            >
              COMMISSIONS
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>Global Commissions</div>
              <div>Worldwide Production</div>

              {/* Direct email pill / badge opening message modal */}
              <div style={{ marginTop: '0.75rem' }}>
                <button
                  ref={commissionPillRef}
                  type="button"
                  onClick={() => setIsMessageModalOpen(true)}
                  className="footer-commission-pill"
                  aria-haspopup="dialog"
                  aria-expanded={isMessageModalOpen}
                  aria-label={`Open direct message modal for ${SITE_CONFIG.contactEmail}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.65rem 1.15rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(168, 85, 247, 0.06)',
                    border: '1px solid rgba(192, 132, 252, 0.35)',
                    color: '#c084fc',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    letterSpacing: '0.04em',
                    transition: 'all 200ms ease',
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <span>{SITE_CONFIG.contactEmail}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Colophon Row */}
        <div
          className="footer-bottom-row"
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '2.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1.5rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.72rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          <div>&copy; 2026 KRYPTIC.STUDIO &bull; ALL RIGHTS RESERVED</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
            <Link
              href="#privacy"
              className="footer-legal-link"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                transition: 'color 180ms ease',
              }}
            >
              PRIVACY
            </Link>
            <Link
              href="#terms"
              className="footer-legal-link"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                transition: 'color 180ms ease',
              }}
            >
              TERMS
            </Link>
            <Link
              href="#cookies"
              className="footer-legal-link"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                transition: 'color 180ms ease',
              }}
            >
              COOKIES
            </Link>
          </div>
        </div>
      </div>

      <style jsx>{`
        .footer-social-row:hover .footer-social-icon-badge {
          background-color: rgba(168, 85, 247, 0.18) !important;
          border-color: rgba(192, 132, 252, 0.6) !important;
          color: #ffffff !important;
          box-shadow: 0 0 14px rgba(168, 85, 247, 0.4);
          transform: translateY(-1px);
        }

        .footer-social-row:hover .footer-social-text {
          color: #ffffff !important;
        }

        .footer-commission-pill:hover {
          background-color: rgba(168, 85, 247, 0.16) !important;
          border-color: rgba(192, 132, 252, 0.75) !important;
          color: #ffffff !important;
          box-shadow: 0 0 18px rgba(168, 85, 247, 0.35);
        }

        .footer-legal-link:hover {
          color: #ffffff !important;
        }

        @media (max-width: 960px) {
          .footer-main-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 2.75rem !important;
          }
          .footer-col-brand {
            grid-column: span 2 !important;
            margin-bottom: 1rem;
          }
        }

        @media (max-width: 600px) {
          .footer-main-grid {
            grid-template-columns: 1fr !important;
            gap: 2.25rem !important;
          }
          .footer-col-brand {
            grid-column: span 1 !important;
          }
          .footer-bottom-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 1.25rem !important;
          }
        }
      `}</style>

      {isMessageModalOpen && (
        <MessageModal
          isOpen={isMessageModalOpen}
          onClose={() => setIsMessageModalOpen(false)}
          triggerRef={commissionPillRef}
        />
      )}
    </footer>
  );
};
