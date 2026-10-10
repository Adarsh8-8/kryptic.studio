'use client';

import { useEffect, useRef, useState } from 'react';
import { CANVAS_CONFIG } from '@/lib/constants';

const ACCENT = '#a855f7'; // match site's purple; switch to "#5eead4" for teal
const MIN_DURATION = 3000;
const MAX_WAIT = 10000;
const SIZE = 180;
const R = 86;
const CELL_X = 9;
const CELL_Y = 14;
const BAND = 0.06;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

function checkSessionSeen(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('ks_preloader_seen') === 'true';
  } catch {
    return false;
  }
}

export default function Preloader() {
  const [done, setDone] = useState(checkSessionSeen);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // If already marked done from initial state, ensure attributes and event are dispatched
    if (checkSessionSeen()) {
      document.documentElement.setAttribute('data-preloader', 'done');
      window.dispatchEvent(new Event('preloader:done'));
      return;
    }

    const overlay = overlayRef.current;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const text = textRef.current;
    if (!overlay || !wrap || !canvas || !text) return;

    try {
      performance.mark('preloader:start');
    } catch {}

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduce ? 1200 : MIN_DURATION;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    // precompute points once
    const points: { x: number; y: number; fromBottom: number }[] = [];
    const c = SIZE / 2;
    for (let y = CELL_Y / 2; y < SIZE; y += CELL_Y) {
      for (let x = CELL_X / 2; x < SIZE; x += CELL_X) {
        const dx = x - c;
        const dy = y - c;
        if (Math.sqrt(dx * dx + dy * dy) <= R) {
          points.push({ x, y, fromBottom: 1 - (y - (c - R)) / (2 * R) });
        }
      }
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    let windowLoaded = document.readyState === 'complete';
    let fontsReady = false;
    let heroImageReady = false;
    let heroVideosReady = false;

    const onLoad = () => {
      windowLoaded = true;
    };
    if (!windowLoaded) {
      window.addEventListener('load', onLoad);
    }

    // 1. Fonts readiness
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
      }).catch(() => {
        fontsReady = true;
      });
    } else {
      fontsReady = true;
    }

    // 2. Critical hero image and initial canvas frame decode
    const preloadImg = (src: string): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.complete) {
          if (typeof img.decode === 'function') {
            img.decode().then(() => resolve()).catch(() => resolve());
          } else {
            resolve();
          }
        } else {
          img.onload = () => {
            if (typeof img.decode === 'function') {
              img.decode().then(() => resolve()).catch(() => resolve());
            } else {
              resolve();
            }
          };
          img.onerror = () => resolve();
        }
      });
    };

    // 2. Critical hero image and adaptive initial canvas sequence frames
    const preloadedMap = new Map<number, HTMLImageElement>();
    if (typeof window !== 'undefined') {
      (window as any).__ksPreloadedFrames = preloadedMap;
    }

    // Adaptive frame preloading based on navigator.connection
    let framesToPreload = 8; // Default conservative count (prevents huge download stalls)
    try {
      const nav = navigator as any;
      if (nav.connection) {
        const effectiveType = nav.connection.effectiveType;
        const saveData = nav.connection.saveData;
        if (saveData || effectiveType === '2g' || effectiveType === 'slow-2g') {
          framesToPreload = 1; // Only poster frame on very slow networks
        } else if (effectiveType === '3g') {
          framesToPreload = 4; // Lightweight buffer on 3G
        } else if (effectiveType === '4g') {
          framesToPreload = 8; // Smooth 8-frame head-start on fast connections
        }
      }
    } catch {}

    const initialFramePromises: Promise<void>[] = [
      preloadImg('/images/hero/neon_stage.jpg'),
    ];

    const preloadFrameAndStore = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        const pad = String(index + 1).padStart(CANVAS_CONFIG.padLength, '0');
        const img = new Image();
        img.src = `${CANVAS_CONFIG.framesPath}/${CANVAS_CONFIG.filePrefix}${pad}${CANVAS_CONFIG.fileExtension}`;
        img.onload = () => {
          preloadedMap.set(index, img);
          if (typeof img.decode === 'function') {
            img.decode().then(() => resolve()).catch(() => resolve());
          } else {
            resolve();
          }
        };
        img.onerror = () => resolve();
      });
    };

    for (let i = 0; i < framesToPreload; i++) {
      initialFramePromises.push(preloadFrameAndStore(i));
    }

    Promise.all(initialFramePromises)
      .then(() => {
        heroImageReady = true;
      })
      .catch(() => {
        heroImageReady = true;
      });

    // 3. Critical hero videos readiness check
    // For videos set to preload="metadata" or "auto", check readyState >= 3 (HAVE_FUTURE_DATA) or buffered ranges > 0.
    // If video elements have preload="none" and have not initiated loading, we treat them as ready so they don't stall the preloader.
    const checkVideosReady = () => {
      const heroVideoElements = Array.from(document.querySelectorAll<HTMLVideoElement>('#hero video'));
      if (heroVideoElements.length === 0) {
        return true;
      }
      return heroVideoElements.every((v) => {
        if (v.error !== null) return true;
        if (v.preload === 'none' && v.readyState === 0 && v.networkState === 0) return true;
        // For preload="metadata", readyState >= 1 (HAVE_METADATA) or buffered first frame exists
        if (v.preload === 'metadata') {
          return v.readyState >= 1 || (v.buffered && v.buffered.length > 0);
        }
        // If loading was initiated with auto, ensure readyState >= 3 or buffered ranges exist
        return v.readyState >= 3 || (v.buffered && v.buffered.length > 0 && v.buffered.end(0) > 0);
      });
    };

    const videoCheckInterval = setInterval(() => {
      if (checkVideosReady()) {
        heroVideosReady = true;
        clearInterval(videoCheckInterval);
      }
    }, 100);

    const start = performance.now();
    let raf = 0;
    let finishing = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const draw = (p: number) => {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.font = `12px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ACCENT;
      for (const pt of points) {
        let a: number;
        if (pt.fromBottom <= p - BAND) a = 0.95;
        else if (pt.fromBottom >= p) a = 0.16;
        else a = 0.16 + ((p - pt.fromBottom) / BAND) * (0.95 - 0.16);
        ctx.globalAlpha = a;
        ctx.fillText('/', pt.x, pt.y);
      }
      ctx.globalAlpha = 1;
    };

    const finish = () => {
      finishing = true;
      clearInterval(videoCheckInterval);
      timeout = setTimeout(() => {
        overlay.style.transition = 'opacity 600ms ease';
        overlay.style.opacity = '0';
        if (!reduce) {
          wrap.style.transition = 'transform 600ms ease';
          wrap.style.transform = 'scale(1.12)';
        }
        timeout = setTimeout(() => {
          document.documentElement.style.overflow = prevOverflow;
          document.documentElement.setAttribute('data-preloader', 'done');
          try {
            sessionStorage.setItem('ks_preloader_seen', 'true');
            performance.mark('preloader:done');
            performance.measure('preloader', 'preloader:start', 'preloader:done');
          } catch {}
          window.dispatchEvent(new Event('preloader:done'));
          setDone(true);
        }, 600);
      }, 150);
    };

    // Strict 10-second safety timeout
    const SAFETY_TIMEOUT_MS = MAX_WAIT;

    const tick = (now: number) => {
      const elapsed = now - start;
      const allAssetsReady = (windowLoaded || document.readyState === 'complete') && fontsReady && heroImageReady && (heroVideosReady || checkVideosReady());
      const minDurationReached = elapsed >= duration;
      const timedOut = elapsed >= SAFETY_TIMEOUT_MS;

      const tp = Math.min(elapsed / duration, 1);
      let p = easeInOutQuad(tp);

      if (!allAssetsReady && !timedOut) {
        p = Math.min(p, 0.99);
      } else if (minDurationReached && (allAssetsReady || timedOut)) {
        p = 1;
      }

      const n = Math.floor(p * 100);
      text.textContent = `/${n}`;
      draw(p);

      if (p >= 1 && !finishing) {
        finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(videoCheckInterval);
      if (timeout) clearTimeout(timeout);
      window.removeEventListener('load', onLoad);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      className="ks-preloader-overlay"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        zIndex: 2147483000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'all',
      }}
    >
      <div ref={wrapRef} style={{ position: 'relative', width: SIZE, height: SIZE }}>
        <canvas ref={canvasRef} style={{ width: SIZE, height: SIZE, display: 'block' }} />
        <span
          ref={textRef}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontFamily: MONO,
            fontSize: 16,
            fontVariantNumeric: 'tabular-nums',
            textShadow: '0 0 6px #000, 0 0 12px #000',
          }}
        >
          /0
        </span>
      </div>
    </div>
  );
}
