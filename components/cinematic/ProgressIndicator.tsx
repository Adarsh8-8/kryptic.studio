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
        gap: '1.5rem',
        padding: '0.75rem 1.25rem',
        backgroundColor: 'rgba(15, 15, 19, 0.65)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '2px',
      }}
      aria-label={`Step ${activeIndex + 1} of ${CINEMATIC_FEATURES.length}`}
    >
      {/* Current Step Readout */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem' }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1rem',
            color: 'var(--text-primary)',
          }}
        >
          0{activeIndex + 1}
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          / 0{CINEMATIC_FEATURES.length}
        </span>
      </div>

      {/* Segmented Line Progress */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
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
                width: isActive ? '28px' : '12px',
                height: '3px',
                backgroundColor: isActive
                  ? 'var(--accent)'
                  : isPassed
                  ? 'rgba(255, 255, 255, 0.35)'
                  : 'rgba(255, 255, 255, 0.1)',
                transition: 'all 350ms cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: isActive ? '0 0 8px var(--accent-glow)' : 'none',
              }}
            />
          );
        })}
      </div>

      {/* Feature Title Preview */}
      <span
        style={{
          fontSize: '0.75rem',
          fontWeight: 600,
          letterSpacing: '0.12em',
          color: 'var(--text-secondary)',
          textTransform: 'uppercase',
          maxWidth: '140px',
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
