'use client';

import { useEffect, useRef, useCallback } from 'react';
import { FramePreloader } from '@/components/canvas/FramePreloader';
import { CanvasRenderer } from '@/components/canvas/CanvasRenderer';
import { CANVAS_CONFIG } from '@/lib/constants';

interface UseFrameSequenceProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  progress: number;
  totalFrames?: number;
  basePath?: string;
  posterUrl?: string;
  isMobile?: boolean;
}

export function useFrameSequence({
  canvasRef,
  progress,
  totalFrames = CANVAS_CONFIG.totalFrames,
  basePath = CANVAS_CONFIG.desktopPath,
  posterUrl = CANVAS_CONFIG.posterDesktop,
}: UseFrameSequenceProps) {
  const preloaderRef = useRef<FramePreloader | null>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const dimensionsRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  const rafIdRef = useRef<number | null>(null);
  const lastIndexRef = useRef<number>(-1);

  // Initialize preloader & renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    preloaderRef.current = new FramePreloader({
      totalFrames,
      basePath,
      posterUrl,
    });

    rendererRef.current = new CanvasRenderer(canvas);

    // Initial sizing
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;
    dimensionsRef.current = { width, height };
    rendererRef.current.resize(width, height);

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          dimensionsRef.current = { width: w, height: h };
          rendererRef.current?.resize(w, h);
          // Trigger render at current progress
          renderCurrentFrame();
        }
      }
    });

    resizeObserver.observe(canvas);

    return () => {
      resizeObserver.disconnect();
      preloaderRef.current?.destroy();
      preloaderRef.current = null;
      rendererRef.current = null;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [canvasRef, totalFrames, basePath, posterUrl]);

  // Frame rendering logic
  const renderCurrentFrame = useCallback(() => {
    const renderer = rendererRef.current;
    const preloader = preloaderRef.current;
    const { width, height } = dimensionsRef.current;
    if (!renderer || !preloader || width === 0 || height === 0) return;

    const clampedProgress = Math.max(0, Math.min(1, progress));
    const targetIndex = Math.min(
      totalFrames - 1,
      Math.floor(clampedProgress * (totalFrames - 1))
    );

    // Request nearby frames ahead of time
    preloader.preloadWindow(targetIndex, 5);

    const image = preloader.getImage(targetIndex);

    renderer.render(image, targetIndex, totalFrames, {
      width,
      height,
      fit: 'contain',
      progress: clampedProgress,
    });

    lastIndexRef.current = targetIndex;
  }, [progress, totalFrames]);

  // Trigger render on progress change using a single requestAnimationFrame
  useEffect(() => {
    if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(renderCurrentFrame);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [renderCurrentFrame]);

  return {
    currentFrameIndex: Math.floor(Math.max(0, Math.min(1, progress)) * (totalFrames - 1)),
  };
}
