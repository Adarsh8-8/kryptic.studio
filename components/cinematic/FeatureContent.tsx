import React from 'react';
import { CinematicFeature } from '@/data/features';

interface FeatureContentProps {
  feature: CinematicFeature;
  style?: React.CSSProperties;
  className?: string;
  dataIndex?: number;
}

export const FeatureContent: React.FC<FeatureContentProps> = ({
  feature,
  style,
  className = '',
  dataIndex,
}) => {
  // Split title into two lines if it contains two words (e.g. "AI" / "ADVERTISING")
  const renderTitle = (title: string) => {
    const parts = title.trim().split(' ');
    if (parts.length === 2) {
      return (
        <>
          <span style={{ display: 'block' }}>{parts[0]}</span>
          <span style={{ display: 'block' }}>{parts[1]}</span>
        </>
      );
    }
    return title;
  };

  return (
    <article
      className={`feature-item ${className}`}
      data-feature-index={dataIndex}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        willChange: 'transform, opacity, filter',
        pointerEvents: 'auto',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Category Indicator: e.g. "■ 01 / NEXT-GEN COMMERCIALS" */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          marginBottom: '1rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.76rem',
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.8)',
        }}
      >
        <span
          style={{
            width: '7px',
            height: '7px',
            backgroundColor: 'var(--accent)',
            borderRadius: '1.5px',
            boxShadow: '0 0 10px var(--accent)',
            display: 'inline-block',
            flexShrink: 0,
          }}
          aria-hidden="true"
        />
        <span style={{ color: 'var(--accent-light)', fontWeight: 700 }}>
          {feature.index}
        </span>
        <span style={{ color: 'rgba(255, 255, 255, 0.38)', margin: '0 0.15rem' }}>/</span>
        <span style={{ color: 'rgba(255, 255, 255, 0.82)', fontWeight: 600 }}>
          {feature.subtitle.toUpperCase()}
        </span>
      </div>

      {/* Monumental Title — exact Syne bold uppercase style from Reference Image 1 */}
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.95rem, 2.45vw, 2.7rem)',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          lineHeight: 1.05,
          marginBottom: '1.15rem',
          color: '#ffffff',
          textTransform: 'uppercase',
          textShadow: '0 2px 12px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.95)',
        }}
      >
        {renderTitle(feature.title)}
      </h2>

      {/* Concise Editorial Description */}
      <p
        style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'clamp(0.88rem, 1.02vw, 1rem)',
          lineHeight: 1.62,
          color: 'rgba(255, 255, 255, 0.82)',
          marginBottom: '1.45rem',
          maxWidth: '520px',
          textShadow: '0 1px 6px rgba(0, 0, 0, 0.85)',
        }}
      >
        {feature.description}
      </p>

      {/* Subtle Hairline Divider */}
      <div
        style={{
          width: '100%',
          height: '1px',
          backgroundColor: 'rgba(255, 255, 255, 0.14)',
          marginBottom: '1.25rem',
        }}
        aria-hidden="true"
      />

      {/* Key Deliverables Section */}
      <div>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--accent-light)',
            marginBottom: '0.85rem',
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.8)',
          }}
        >
          KEY DELIVERABLES
        </div>

        {/* 2-Column Deliverables Grid with Purple Glow Dots */}
        <div
          className="deliverables-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.65rem 1.25rem',
          }}
        >
          {feature.deliverables.map((item) => (
            <div
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(0.76rem, 0.86vw, 0.86rem)',
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.95)',
                lineHeight: 1.35,
                minWidth: 0,
                textShadow: '0 1px 5px rgba(0, 0, 0, 0.9)',
              }}
            >
              <span
                style={{
                  width: '5px',
                  height: '5px',
                  backgroundColor: 'var(--accent)',
                  boxShadow: '0 0 8px var(--accent)',
                  borderRadius: '50%',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              />
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={item}
              >
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};



