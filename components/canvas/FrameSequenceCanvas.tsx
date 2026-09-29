'use client';

import React, { useRef } from 'react';
import { useFrameSequence } from '@/hooks/useFrameSequence';
import { CANVAS_CONFIG } from '@/lib/constants';

interface FrameSequenceCanvasProps {
  progress: number;
  isReducedMotion?: boolean;
  className?: string;
}

export const FrameSequenceCanvas: React.FC<FrameSequenceCanvasProps> = ({
  progress,
  isReducedMotion = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hook handles sizing, preloading, progress scrubbing, and render calls
  useFrameSequence({
    canvasRef,
    progress: isReducedMotion ? 0.3 : progress,
    totalFrames: CANVAS_CONFIG.totalFrames,
    basePath: CANVAS_CONFIG.desktopPath,
    posterUrl: CANVAS_CONFIG.posterDesktop,
  });

  return (
    <div
      className={`canvas-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
