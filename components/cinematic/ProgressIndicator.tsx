'use client';

import React from 'react';
import { CINEMATIC_FEATURES } from '@/data/features';

interface ProgressIndicatorProps {
  activeIndex: number;
  currentFrame?: number;
  progress?: number;
  totalFrames?: number;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  activeIndex,
  currentFrame,
  progress = 0,
  totalFrames = 262,
}) => {
  const currentFeature = CINEMATIC_FEATURES[activeIndex] || CINEMATIC_FEATURES[0];
  const frameNum = currentFrame !== undefined
    ? currentFrame + 1
    : Math.round(progress * (totalFrames - 1)) + 1;
  const formattedFrame = String(Math.min(totalFrames, Math.max(1, frameNum))).padStart(3, '0');


  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
        pointerEvents: 'auto',
      }}
      aria-label={`Frame ${formattedFrame} of ${totalFrames} — ${currentFeature.title}`}
    >
      {/* Frame Timecode Readout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '1px',
            backgroundColor: 'var(--accent)',
            boxShadow: '0 0 8px var(--accent)',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: 'var(--text-primary)',
            textTransform: 'uppercase',
          }}
        >
          FRAME {formattedFrame} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/ {totalFrames}</span>
        </span>
      </div>

      {/* Subtle Divider */}
      <span
        style={{
          width: '1px',
          height: '14px',
          backgroundColor: 'var(--border-subtle)',
          display: 'inline-block',
        }}
        aria-hidden="true"
      />

      {/* Segmented Scrub Track (Hairline, unboxed) */}
      <div
        style={{
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
        }}
        aria-hidden="true"
      >
        {CINEMATIC_FEATURES.map((feat, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < activeIndex;

          return (
            <div
              key={feat.id}
              style={{
                width: isActive ? '24px' : '8px',
                height: '2px',
                backgroundColor: isActive
                  ? 'var(--accent-light)'
                  : isPassed
                  ? 'rgba(168, 85, 247, 0.4)'
                  : 'rgba(255, 255, 255, 0.15)',
                transition: 'all 250ms ease-out',
                boxShadow: isActive ? '0 0 8px var(--accent-glow)' : 'none',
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
          fontWeight: 600,
          letterSpacing: '0.14em',
          color: 'var(--accent-light)',
          textTransform: 'uppercase',
          maxWidth: '180px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {currentFeature.title}
      </span>
    </div>
  );
};

