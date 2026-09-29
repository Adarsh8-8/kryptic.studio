import React from 'react';
import Link from 'next/link';
import { SITE_CONFIG, NAV_LINKS } from '@/lib/constants';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderTop: '1px solid var(--border-subtle)',
        padding: '5rem 0 3.5rem 0',
      }}
    >
      <div className="container">
        {/* Main Footer Columns */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(12, 1fr)',
            gap: 'clamp(2rem, 4vw, 4rem)',
            marginBottom: '4.5rem',
          }}
        >
          {/* Brand Col */}
          <div style={{ gridColumn: 'span 5' }} className="footer-col-brand">
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.25rem',
                letterSpacing: '0.12em',
                marginBottom: '1.25rem',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
              }}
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
              {SITE_CONFIG.name}
            </div>
            <p
              style={{
                fontSize: '0.925rem',
                color: 'var(--text-muted)',
                lineHeight: 1.65,
                maxWidth: '34ch',
              }}
            >
              {SITE_CONFIG.tagline}. High-end commercial production, cinematic neural synthesis, and
              procedural spatial visual systems.
            </p>
          </div>

          {/* Navigation Links Col */}
          <div style={{ gridColumn: 'span 2' }} className="footer-col-nav">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '1.25rem',
              }}
            >
              {'// INDEX'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.1em',
                    color: 'var(--text-secondary)',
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
            </div>
          </div>

          {/* Socials Col */}
          <div style={{ gridColumn: 'span 2' }} className="footer-col-social">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '1.25rem',
              }}
            >
              {'// NETWORK'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {Object.entries(SITE_CONFIG.socials).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.1em',
                    color: 'var(--text-secondary)',
                    textTransform: 'uppercase',
                    transition: 'color 200ms ease',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                  }}
                >
                  {name}
                </a>
              ))}
            </div>
          </div>

          {/* Studio Direct Col */}
          <div style={{ gridColumn: 'span 3' }} className="footer-col-direct">
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: '1.25rem',
              }}
            >
              {'// COMMISSIONS'}
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              <div>GLOBAL COMMISSIONS</div>
              <div>WORLDWIDE PRODUCTION</div>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                style={{ color: 'var(--accent-light)', marginTop: '0.25rem' }}
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Colophon Row */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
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
          <div>&copy; {currentYear} KRYPTIC.STUDIO &bull; ALL RIGHTS RESERVED</div>
          <div>ART DIRECTION &amp; CINEMATIC ENGINEERING</div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .footer-col-brand {
            grid-column: span 12 !important;
            margin-bottom: 2rem;
          }
          .footer-col-nav {
            grid-column: span 4 !important;
          }
          .footer-col-social {
            grid-column: span 4 !important;
          }
          .footer-col-direct {
            grid-column: span 4 !important;
          }
        }
        @media (max-width: 600px) {
          .footer-col-nav,
          .footer-col-social,
          .footer-col-direct {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </footer>
  );
};
