'use client';

import React from 'react';
import { CINEMATIC_FEATURES } from '@/data/features';

interface ProgressIndicatorProps {
  activeIndex: number;
  progress: number;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  activeIndex,
  progress,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.75rem',
        padding: '0.85rem 1.5rem',
        backgroundColor: 'rgba(11, 11, 14, 0.75)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--border-light)',
        borderRadius: '1px',
      }}
      aria-label={`Step ${activeIndex + 1} of ${CINEMATIC_FEATURES.length}`}
    >
      {/* Step Readout */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: '0.95rem',
            color: 'var(--text-primary)',
          }}
        >
          0{activeIndex + 1}
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          / 0{CINEMATIC_FEATURES.length}
        </span>
      </div>

      {/* Segmented Scrub Track */}
      <div
        style={{
          display: 'flex',
          gap: '5px',
          alignItems: 'center',
        }}
      >
        {CINEMATIC_FEATURES.map((feat, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;

          return (
            <div
              key={feat.id}
              style={{
                width: isActive ? '32px' : '10px',
                height: '2px',
                backgroundColor: isActive
                  ? 'var(--accent-light)'
                  : isPassed
                  ? 'rgba(255, 255, 255, 0.3)'
                  : 'rgba(255, 255, 255, 0.1)',
                transition: 'all 300ms cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isActive ? '0 0 10px var(--accent-glow)' : 'none',
              }}
            />
          );
        })}
      </div>

      {/* Active Feature Name */}
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.72rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          maxWidth: '160px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {CINEMATIC_FEATURES[activeIndex]?.title}
      </span>
    </div>
  );
};
