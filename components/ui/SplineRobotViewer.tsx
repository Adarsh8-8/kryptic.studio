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
  const [hasTriggeredLoad, setHasTriggeredLoad] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const appRef = useRef<any>(null);

  // Keep ref mirror for async load completion check
  const shouldPlayRef = useRef(false);
  shouldPlayRef.current = isInViewport && isTabVisible;

  // 1. Continuous IntersectionObserver: stays connected to track viewport entrance/exit
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    if (!('IntersectionObserver' in window)) {
      setHasTriggeredLoad(true);
      setIsInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setHasTriggeredLoad(true);
          setIsInViewport(true);
        } else {
          setIsInViewport(false);
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, []);

  // 2. Tab visibility listener: pauses when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      setIsTabVisible(!document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // 3. Lazy initialize Spline Application only when nearing viewport for the first time
  useEffect(() => {
    if (!hasTriggeredLoad) return;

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
          appRef.current = null;
        }

        const app = new Application(canvasRef.current);

        await app.load(sceneUrl);

        if (isCancelled) {
          try {
            app.dispose();
          } catch {
            // ignore
          }
          return;
        }

        appRef.current = app;
        setIsLoaded(true);

        // If off-screen or tab hidden by the time load finished, pause immediately
        if (!shouldPlayRef.current && typeof app.stop === 'function') {
          app.stop();
        }

        if (onLoad) {
          onLoad(app);
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to load Spline scene:', err);
        }
      }
    };

    initSpline();

    return () => {
      isCancelled = true;
      if (appRef.current) {
        if (typeof appRef.current.stop === 'function') {
          try {
            appRef.current.stop();
          } catch {
            // ignore
          }
        }
        if (typeof appRef.current.dispose === 'function') {
          try {
            appRef.current.dispose();
          } catch {
            // ignore
          }
        }
        appRef.current = null;
      }
    };
  }, [hasTriggeredLoad, sceneUrl, onLoad]);

  // 4. Play / pause render loop according to viewport and tab visibility
  useEffect(() => {
    const app = appRef.current;
    if (!app || !isLoaded) return;

    const shouldPlay = isInViewport && isTabVisible;

    if (shouldPlay) {
      if (typeof app.play === 'function') {
        try {
          app.play();
        } catch {
          // ignore
        }
      }
    } else {
      if (typeof app.stop === 'function') {
        try {
          app.stop();
        } catch {
          // ignore
        }
      }
    }
  }, [isInViewport, isTabVisible, isLoaded]);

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
