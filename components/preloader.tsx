'use client';

import { useEffect, useRef, useState } from 'react';

const ACCENT = '#a855f7'; // match site's purple; switch to "#5eead4" for teal
const MIN_DURATION = 3000;
const MAX_WAIT = 12000;
const SIZE = 180;
const R = 86;
const CELL_X = 9;
const CELL_Y = 14;
const BAND = 0.06;
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const easeInOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export default function Preloader() {
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const text = textRef.current;
    if (!overlay || !wrap || !canvas || !text) return;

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

    let loaded = document.readyState === 'complete';
    let fontsReady = false;
    const onLoad = () => {
      loaded = true;
    };
    if (!loaded) window.addEventListener('load', onLoad);
    document.fonts.ready.then(() => {
      fontsReady = true;
    });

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
          window.dispatchEvent(new Event('preloader:done'));
          setDone(true);
        }, 600);
      }, 150);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const ready = loaded && fontsReady;
      const tp = Math.min(elapsed / duration, 1);
      let p = easeInOutQuad(tp);
      if (!ready && elapsed < MAX_WAIT) p = Math.min(p, 0.99);
      else if (elapsed >= MAX_WAIT) p = 1;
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
      if (timeout) clearTimeout(timeout);
      window.removeEventListener('load', onLoad);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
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
