'use client';

import React, { useEffect, useRef, useState } from 'react';

interface SplineRobotViewerProps {
  sceneUrl?: string;
  className?: string;
  onLoad?: (app: any) => void;
}

export const SplineRobotViewer: React.FC<SplineRobotViewerProps> = ({
  sceneUrl = 'https://prod.spline.design/C1kkAAipxbe76V3I/scene.splinecode',
  className = '',
  onLoad,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const appRef = useRef<any>(null);

  // Lazy loading observer: Only initialize 3D WebGL context when nearing viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    if (!('IntersectionObserver' in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setIsInView(true);
          // Once triggered into view, keep loaded for smooth interaction
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Initialize Spline Application only when visible
  useEffect(() => {
    if (!isInView) return;

    let isCancelled = false;

    const initSpline = async () => {
      if (!canvasRef.current) return;

      try {
        const { Application } = await import('@splinetool/runtime');
        if (isCancelled || !canvasRef.current) return;

        // Dispose previous instance if re-initializing
        if (appRef.current && typeof appRef.current.dispose === 'function') {
          try {
            appRef.current.dispose();
          } catch {
            // ignore
          }
        }

        const app = new Application(canvasRef.current);
        appRef.current = app;

        await app.load(sceneUrl);

        if (!isCancelled) {
          setIsLoaded(true);
          if (onLoad) {
            onLoad(app);
          }
        }
      } catch (err) {
        console.error('Failed to load Spline scene:', err);
      }
    };

    initSpline();

    return () => {
      isCancelled = true;
      if (appRef.current && typeof appRef.current.dispose === 'function') {
        try {
          appRef.current.dispose();
        } catch {
          // ignore cleanup errors
        }
        appRef.current = null;
      }
    };
  }, [isInView, sceneUrl, onLoad]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          outline: 'none',
          opacity: isLoaded ? 1 : 0.05,
          transition: 'opacity 600ms ease-out',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 88% at 50% 50%, rgba(0, 0, 0, 1) 68%, rgba(0, 0, 0, 0) 100%)',
          maskImage:
            'radial-gradient(ellipse 90% 88% at 50% 50%, rgba(0, 0, 0, 1) 68%, rgba(0, 0, 0, 0) 100%)',
        }}
      />

      {!isLoaded && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              border: '2px solid rgba(168, 85, 247, 0.25)',
              borderTopColor: '#c084fc',
              borderRadius: '50%',
              animation: 'spline-spin 0.9s linear infinite',
              boxShadow: '0 0 16px rgba(168, 85, 247, 0.4)',
            }}
          />
          <style jsx>{`
            @keyframes spline-spin {
              to {
                transform: rotate(360deg);
              }
            }
          `}</style>
        </div>
      )}
    </div>
  );
};
