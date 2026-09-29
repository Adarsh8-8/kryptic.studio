'use client';

import React from 'react';
import { CINEMATIC_FEATURES } from '@/data/features';
import { FeatureContent } from './FeatureContent';
import { FrameSequenceCanvas } from '../canvas/FrameSequenceCanvas';
import { ProgressIndicator } from './ProgressIndicator';

interface FeatureStageProps {
  progress: number;
  activeIndex: number;
  isReducedMotion: boolean;
  featureContainerRef: React.RefObject<HTMLDivElement | null>;
}

export const FeatureStage: React.FC<FeatureStageProps> = ({
  progress,
  activeIndex,
  isReducedMotion,
  featureContainerRef,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Background Ambience Radial Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.08) 0%, rgba(7, 7, 9, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Dominant Centered Canvas Visual */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '1200px',
            height: '80vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FrameSequenceCanvas
            progress={progress}
            isReducedMotion={isReducedMotion}
          />
        </div>
      </div>

      {/* Floating Foreground Content Layout */}
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 3,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          paddingTop: 'calc(var(--header-height) + 2rem)',
          paddingBottom: '3rem',
          pointerEvents: 'none',
        }}
      >
        {/* Top Header Tag */}
        <div style={{ pointerEvents: 'auto' }}>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span
              style={{
                width: '4px',
                height: '4px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent)',
              }}
            />
            CINEMATIC CAPABILITIES
          </span>
        </div>

        {/* Feature Cards Mount Area */}
        <div
          ref={featureContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '560px',
            minHeight: '340px',
            pointerEvents: 'auto',
          }}
        >
          {CINEMATIC_FEATURES.map((feature, idx) => (
            <FeatureContent
              key={feature.id}
              feature={feature}
              dataIndex={idx}
            />
          ))}
        </div>

        {/* Bottom Status / Progress Indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'auto',
          }}
        >
          <ProgressIndicator activeIndex={activeIndex} progress={progress} />

          <div
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              color: 'var(--text-muted)',
            }}
            className="scroll-indicator-text"
          >
            <span>SCROLL TO SCRUB TIMELINE</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (min-width: 768px) {
          .scroll-indicator-text {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
