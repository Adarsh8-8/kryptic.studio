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
  const [isInView, setIsInView] = useState(false);
  const isInViewRef = useRef(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const isLoadedRef = useRef(false);
  const appRef = useRef<any>(null);

  // Helper to coordinate play/stop based on current in-view state and tab visibility
  const updatePlayback = (inView: boolean, tabVisible: boolean) => {
    const app = appRef.current;
    if (!app || !isLoadedRef.current) return;

    if (inView && tabVisible) {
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
  };

  // 1. Continuous IntersectionObserver: tracks whether viewer is in view
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;

    if (!('IntersectionObserver' in window)) {
      isInViewRef.current = true;
      setIsInView(true);
      setHasTriggeredLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const inView = Boolean(entry.isIntersecting);
        isInViewRef.current = inView;
        setIsInView(inView);

        if (inView) {
          setHasTriggeredLoad(true);
        }

        const isTabVisible = typeof document !== 'undefined' && !document.hidden;
        updatePlayback(inView, isTabVisible);
      },
      { rootMargin: '300px' }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, []);

  // 2. Tab visibility listener: calls play() ONLY when tab is visible AND viewer is in view
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      const isTabVisible = !document.hidden;
      // Crucial: Only play if tab is visible AND the viewer is in view (isInView).
      // If tab is hidden OR viewer is off-screen, keep render loop stopped.
      updatePlayback(isInViewRef.current, isTabVisible);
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
        isLoadedRef.current = true;
        setIsLoaded(true);

        // Check if visible and in view at the moment loading completed
        const isTabVisible = typeof document !== 'undefined' && !document.hidden;
        updatePlayback(isInViewRef.current, isTabVisible);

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
      isLoadedRef.current = false;
    };
  }, [hasTriggeredLoad, sceneUrl, onLoad]);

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
