'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { HeroFrameManager } from '@/lib/canvas/HeroFrameManager';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface HeroCanvasProps {
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  totalFrames?: number;
}

const NATURAL_WIDTH = 1920;
const NATURAL_HEIGHT = 1080;
const ASPECT_RATIO = NATURAL_WIDTH / NATURAL_HEIGHT; // 16:9
const LERP_FACTOR = 0.12;

export const HeroCanvas: React.FC<HeroCanvasProps> = ({
  scrollContainerRef,
  totalFrames = 100,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const managerRef = useRef<HeroFrameManager | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);
  const dimensionsRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const prefersReducedMotion = useReducedMotion();

  // Draw a specific frame onto the canvas with cover cropping
  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    const manager = managerRef.current;
    if (!canvas || !manager) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const img = manager.getNearestLoadedImage(frameIndex);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const { width: cssW, height: cssH } = dimensionsRef.current;
    if (cssW === 0 || cssH === 0) return;

    const canvasRatio = cssW / cssH;
    let drawW = cssW;
    let drawH = cssH;
    let offsetX = 0;
    let offsetY = 0;

    // Cinematic cover-style crop: fill viewport, never distort, keep center
    if (canvasRatio > ASPECT_RATIO) {
      // Wider than 16:9 (ultrawide monitors)
      drawW = cssW;
      drawH = cssW / ASPECT_RATIO;
      offsetX = 0;
      offsetY = (cssH - drawH) / 2;
    } else {
      // Narrower than 16:9 (laptops, tablets, mobile)
      drawH = cssH;
      drawW = cssH * ASPECT_RATIO;
      offsetX = (cssW - drawW) / 2;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }, []);

  // Update canvas internal buffer dimensions based on DPR and CSS size
  const updateCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || window.innerWidth;
    const cssH = rect.height || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    dimensionsRef.current = { width: cssW, height: cssH, dpr };

    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);

    const ctx = canvas.getContext('2d', { alpha: false });
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    // Re-draw current frame after resize
    drawFrame(Math.round(currentFrameRef.current));
  }, [drawFrame]);

  // Calculate targetFrame from scroll progress within the 400vh section
  const updateTargetFrameFromScroll = useCallback(() => {
    if (prefersReducedMotion) return;

    const container = scrollContainerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const totalTravel = container.offsetHeight - window.innerHeight;
    if (totalTravel <= 0) return;

    // rect.top starts at 0 and becomes negative as the user scrolls down
    const currentTravel = -rect.top;
    const normalizedProgress = Math.max(0, Math.min(1, currentTravel / totalTravel));

    targetFrameRef.current = normalizedProgress * (totalFrames - 1);
  }, [scrollContainerRef, totalFrames, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;

    // Initialize the progressive frame manager
    const manager = new HeroFrameManager({
      totalFrames,
      basePath: '/frames',
      filePrefix: 'ezgif-frame-',
      fileExtension: '.png',
      padLength: 3,
      cacheLimit: 28,
      onInitialFrameReady: () => {
        // As soon as frame 1 (index 0) is ready, draw it immediately
        drawFrame(0);
      },
    });

    managerRef.current = manager;

    // Set initial sizing
    updateCanvasDimensions();

    // Listen to resize and scroll
    const handleResize = () => {
      updateCanvasDimensions();
      updateTargetFrameFromScroll();
    };

    const handleScroll = () => {
      updateTargetFrameFromScroll();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check of scroll position
    updateTargetFrameFromScroll();

    // Reduced motion handling
    if (prefersReducedMotion) {
      drawFrame(0);
      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll);
        manager.destroy();
        managerRef.current = null;
      };
    }

    // Persistent requestAnimationFrame loop for smooth scrubbing
    let isRunning = true;

    const tick = () => {
      if (!isRunning) return;

      // Also update scroll calculation in RAF to sync with Lenis smooth scrolling
      updateTargetFrameFromScroll();

      const target = targetFrameRef.current;
      const current = currentFrameRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.001) {
        currentFrameRef.current += diff * LERP_FACTOR;
      } else {
        currentFrameRef.current = target;
      }

      const frameIndex = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(currentFrameRef.current))
      );

      // Tell manager to prioritize preloading around the active frame in direction of movement
      manager.preloadWindow(frameIndex, diff);

      // Render the frame onto canvas
      drawFrame(frameIndex);

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      isRunning = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      manager.destroy();
      managerRef.current = null;
    };
  }, [
    totalFrames,
    prefersReducedMotion,
    updateCanvasDimensions,
    updateTargetFrameFromScroll,
    drawFrame,
  ]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'sticky',
        top: 0,
        left: 0,
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
        backgroundColor: '#060608',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
