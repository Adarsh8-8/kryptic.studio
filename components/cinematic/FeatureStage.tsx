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
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      {/* Background Ambience Radial Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 50%, rgba(157, 78, 221, 0.09) 0%, rgba(6, 6, 8, 0) 75%)',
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
            maxWidth: '1280px',
            height: '84vh',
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
          paddingTop: 'calc(var(--header-height) + 2.5rem)',
          paddingBottom: '3rem',
          pointerEvents: 'none',
        }}
      >
        {/* Top Header Tag */}
        <div style={{ pointerEvents: 'auto' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--accent-light)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            <span
              style={{
                width: '5px',
                height: '5px',
                backgroundColor: 'var(--accent)',
                borderRadius: '1px',
              }}
            />
            <span>[ 02 // SIGNATURE CAPABILITIES ]</span>
          </span>
        </div>

        {/* Feature Cards Mount Area */}
        <div
          ref={featureContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '560px',
            minHeight: '360px',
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

        {/* Bottom Status / Progress Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'auto',
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.25rem',
          }}
        >
          <ProgressIndicator activeIndex={activeIndex} progress={progress} />

          <div
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.65rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
            className="scroll-indicator-text"
          >
            <span>TIMELINE SCRUB ACTIVE</span>
            <span>&bull;</span>
            <span>STOP SCROLL TO FREEZE</span>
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
