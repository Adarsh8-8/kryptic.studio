'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;

    const dot = dotRef.current;
    if (!dot) return;

    let x = -100;
    let y = -100;
    let raf = 0;
    let hideStyle: HTMLStyleElement | null = null;

    const paint = () => {
      raf = 0;
      dot.style.transform = `translate3d(${x - 8}px, ${y - 8}px, 0)`;
    };

    const ensureHidden = () => {
      if (hideStyle) return;
      hideStyle = document.createElement('style');
      hideStyle.setAttribute('data-custom-cursor', '');
      hideStyle.textContent =
        'html, html *, html *::before, html *::after { cursor: none !important; }';
      document.head.appendChild(hideStyle);
    };

    const onMove = (e: MouseEvent | PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.opacity = '1';
      ensureHidden();
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        dot.style.opacity = '0';
      }
    };

    const onOver = () => {
      dot.style.opacity = '1';
    };

    const opts = { passive: true, capture: true } as const;
    window.addEventListener('mousemove', onMove, opts);
    window.addEventListener('pointermove', onMove, opts);
    document.addEventListener('mouseout', onOut);
    document.addEventListener('mouseover', onOver);

    return () => {
      window.removeEventListener('mousemove', onMove, opts);
      window.removeEventListener('pointermove', onMove, opts);
      document.removeEventListener('mouseout', onOut);
      document.removeEventListener('mouseover', onOver);
      if (raf) cancelAnimationFrame(raf);
      hideStyle?.remove();
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <div
      ref={dotRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 16,
        height: 16,
        borderRadius: '50%',
        backgroundColor: '#ffffff',
        pointerEvents: 'none',
        zIndex: 2147483647,
        opacity: 0,
        willChange: 'transform',
        transform: 'translate3d(-100px,-100px,0)',
        margin: 0,
        padding: 0,
        border: 'none',
        display: 'block',
      }}
    />,
    document.body
  );
}
