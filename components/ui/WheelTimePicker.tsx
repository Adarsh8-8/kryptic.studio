'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';

export interface WheelTimePickerProps {
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
  onChange: (hour: string, minute: string, period: 'AM' | 'PM') => void;
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS: ('AM' | 'PM')[] = ['AM', 'PM'];

const ITEM_HEIGHT = 44; // Height of each row item in px
const VISIBLE_COUNT = 5; // 5 visible rows (center is index 2)
const CENTER_INDEX = 2; // Middle item offset

interface WheelColumnProps {
  label: string;
  items: string[];
  value: string;
  onSelect: (val: string) => void;
  width?: string;
}

const WheelColumn: React.FC<WheelColumnProps> = ({
  label,
  items,
  value,
  onSelect,
  width = '1fr',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const startScrollTopRef = useRef(0);
  const hasMovedRef = useRef(false);

  // Keep track of the currently active/centered index
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = items.indexOf(value);
    return idx >= 0 ? idx : 0;
  });

  // Scroll to current value on mount or when value updates externally
  const scrollToIndex = useCallback((index: number, smooth = true) => {
    if (!containerRef.current) return;
    const targetScrollTop = index * ITEM_HEIGHT;
    if (Math.abs(containerRef.current.scrollTop - targetScrollTop) > 1) {
      if (smooth) {
        containerRef.current.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
      } else {
        containerRef.current.scrollTop = targetScrollTop;
      }
    }
  }, []);

  useEffect(() => {
    const idx = items.indexOf(value);
    if (idx >= 0) {
      setActiveIndex(idx);
      // Wait for layout on initial render
      const timer = setTimeout(() => {
        scrollToIndex(idx, false);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [value, items, scrollToIndex]);

  // Handle native scroll & scroll snap settling
  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollTop = containerRef.current.scrollTop;
    const rawIndex = Math.round(scrollTop / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(items.length - 1, rawIndex));

    if (clampedIndex !== activeIndex) {
      setActiveIndex(clampedIndex);
    }
    if (items[clampedIndex] && items[clampedIndex] !== value) {
      onSelect(items[clampedIndex]);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (activeIndex > 0) {
        const nextIndex = activeIndex - 1;
        scrollToIndex(nextIndex, true);
        onSelect(items[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (activeIndex < items.length - 1) {
        const nextIndex = activeIndex + 1;
        scrollToIndex(nextIndex, true);
        onSelect(items[nextIndex]);
      }
    }
  };

  // Click directly on an item
  const handleItemClick = (idx: number) => {
    if (hasMovedRef.current) return;
    scrollToIndex(idx, true);
    onSelect(items[idx]);
  };

  // Mouse Drag Support
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    startYRef.current = e.clientY;
    startScrollTopRef.current = containerRef.current.scrollTop;
    containerRef.current.style.scrollSnapType = 'none';
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const deltaY = e.clientY - startYRef.current;
    if (Math.abs(deltaY) > 4) {
      hasMovedRef.current = true;
    }
    containerRef.current.scrollTop = startScrollTopRef.current - deltaY;
  };

  const handleMouseUpOrLeave = () => {
    if (!isDraggingRef.current || !containerRef.current) return;
    isDraggingRef.current = false;
    containerRef.current.style.scrollSnapType = 'y mandatory';

    // Snap to nearest item
    const scrollTop = containerRef.current.scrollTop;
    const nearestIndex = Math.max(
      0,
      Math.min(items.length - 1, Math.round(scrollTop / ITEM_HEIGHT))
    );
    scrollToIndex(nearestIndex, true);
    onSelect(items[nearestIndex]);
  };

  return (
    <div
      style={{
        flex: width === '1fr' ? 1 : undefined,
        width: width !== '1fr' ? width : undefined,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        ref={containerRef}
        role="listbox"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="wheel-column-scroll"
        style={{
          width: '100%',
          height: `${ITEM_HEIGHT * VISIBLE_COUNT}px`,
          overflowY: 'scroll',
          scrollSnapType: 'y mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          cursor: 'grab',
          userSelect: 'none',
          outline: 'none',
          position: 'relative',
        }}
      >
        {/* Top spacer to allow 1st item to reach the middle slot */}
        <div
          aria-hidden="true"
          style={{
            height: `${ITEM_HEIGHT * CENTER_INDEX}px`,
            flexShrink: 0,
          }}
        />

        {/* Item list */}
        {items.map((item, idx) => {
          const distance = Math.abs(idx - activeIndex);
          const isSelected = distance === 0;
          const isAdjacent = distance === 1;

          // Realistic 3D drum perspective scaling & opacity
          let opacity = 0.22;
          let scale = 0.82;
          let color = 'rgba(255, 255, 255, 0.35)';

          if (isSelected) {
            opacity = 1;
            scale = 1.08;
            color = '#ffffff';
          } else if (isAdjacent) {
            opacity = 0.65;
            scale = 0.94;
            color = 'rgba(255, 255, 255, 0.7)';
          }

          return (
            <div
              key={`${label}-${item}`}
              role="option"
              aria-selected={isSelected}
              onClick={() => handleItemClick(idx)}
              style={{
                height: `${ITEM_HEIGHT}px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                scrollSnapAlign: 'center',
                scrollSnapStop: 'normal',
                fontFamily: 'var(--font-mono)',
                fontSize: isSelected ? '1.38rem' : '1.1rem',
                fontWeight: isSelected ? 700 : 500,
                color,
                opacity,
                transform: `scale(${scale})`,
                transition:
                  'transform 140ms ease-out, opacity 140ms ease-out, color 140ms ease-out',
                textShadow: isSelected
                  ? '0 0 16px rgba(192, 132, 252, 0.7), 0 0 4px rgba(255, 255, 255, 0.9)'
                  : 'none',
                cursor: 'pointer',
              }}
            >
              {item}
            </div>
          );
        })}

        {/* Bottom spacer to allow last item to reach the middle slot */}
        <div
          aria-hidden="true"
          style={{
            height: `${ITEM_HEIGHT * (VISIBLE_COUNT - 1 - CENTER_INDEX)}px`,
            flexShrink: 0,
          }}
        />
      </div>
    </div>
  );
};

export const WheelTimePicker: React.FC<WheelTimePickerProps> = ({
  hour,
  minute,
  period,
  onChange,
}) => {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: '360px',
        margin: '0 auto',
      }}
    >
      {/* Column Titles */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 18px 1fr 1fr',
          alignItems: 'center',
          textAlign: 'center',
          marginBottom: '0.65rem',
          padding: '0 0.5rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.7rem',
          fontWeight: 600,
          letterSpacing: '0.14em',
          color: 'rgba(255, 255, 255, 0.45)',
          textTransform: 'uppercase',
        }}
      >
        <div>HOUR</div>
        <div />
        <div>MINUTE</div>
        <div>PERIOD</div>
      </div>

      {/* Main Wheel Viewport */}
      <div
        style={{
          position: 'relative',
          backgroundColor: 'rgba(18, 12, 28, 0.85)',
          border: '1px solid rgba(168, 85, 247, 0.28)',
          borderRadius: '20px',
          padding: '0 0.5rem',
          boxShadow:
            'inset 0 2px 14px rgba(0, 0, 0, 0.7), 0 15px 35px rgba(0, 0, 0, 0.5), 0 0 20px rgba(147, 51, 234, 0.08)',
          overflow: 'hidden',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        {/* Subtle Violet Highlight on the Active Center Selection Row */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: `${ITEM_HEIGHT * CENTER_INDEX}px`,
            left: '8px',
            right: '8px',
            height: `${ITEM_HEIGHT}px`,
            borderRadius: '12px',
            backgroundColor: 'rgba(168, 85, 247, 0.16)',
            borderTop: '1px solid rgba(192, 132, 252, 0.45)',
            borderBottom: '1px solid rgba(192, 132, 252, 0.45)',
            boxShadow:
              '0 0 20px rgba(168, 85, 247, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {/* Top Vignette Fade Mask for Cylinder 3D Effect */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: `${ITEM_HEIGHT * CENTER_INDEX + 6}px`,
            background:
              'linear-gradient(to bottom, rgba(14, 10, 22, 0.98) 15%, rgba(14, 10, 22, 0.75) 55%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />

        {/* Bottom Vignette Fade Mask for Cylinder 3D Effect */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: `${ITEM_HEIGHT * (VISIBLE_COUNT - 1 - CENTER_INDEX) + 6}px`,
            background:
              'linear-gradient(to top, rgba(14, 10, 22, 0.98) 15%, rgba(14, 10, 22, 0.75) 55%, transparent 100%)',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />

        {/* Columns Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 18px 1fr 1fr',
            alignItems: 'center',
            position: 'relative',
            zIndex: 3,
          }}
        >
          {/* Hour Column (01-12) */}
          <WheelColumn
            label="Hour"
            items={HOURS}
            value={hour}
            onSelect={(val) => onChange(val, minute, period)}
          />

          {/* Glowing Colon Divider in Center Row */}
          <div
            style={{
              height: `${ITEM_HEIGHT * VISIBLE_COUNT}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.45rem',
              fontWeight: 700,
              color: '#c084fc',
              textShadow: '0 0 14px rgba(192, 132, 252, 0.8)',
              userSelect: 'none',
              paddingBottom: '2px',
            }}
          >
            :
          </div>

          {/* Minute Column (00-59) */}
          <WheelColumn
            label="Minute"
            items={MINUTES}
            value={minute}
            onSelect={(val) => onChange(hour, val, period)}
          />

          {/* Period Column (AM/PM) */}
          <WheelColumn
            label="Period"
            items={PERIODS}
            value={period}
            onSelect={(val) => onChange(hour, minute, val as 'AM' | 'PM')}
          />
        </div>
      </div>

      {/* Helper text below wheel */}
      <div
        style={{
          marginTop: '0.75rem',
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'rgba(255, 255, 255, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.4rem',
        }}
      >
        <span>Scroll, swipe or click to select your preferred time</span>
      </div>

      <style jsx global>{`
        .wheel-column-scroll::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default WheelTimePicker;
