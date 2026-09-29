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
  return (
    <article
      className={`feature-item ${className}`}
      data-feature-index={dataIndex}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        maxWidth: '540px',
        willChange: 'transform, opacity, filter',
        pointerEvents: 'auto',
        ...style,
      }}
    >
      {/* Editorial Index Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          marginBottom: '1.25rem',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--accent-light)',
            letterSpacing: '0.04em',
          }}
        >
          [{feature.index}]
        </span>
        <span
          style={{
            width: '28px',
            height: '1px',
            backgroundColor: 'var(--border-light)',
          }}
        />
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            fontWeight: 700,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {feature.subtitle}
        </span>
      </div>

      {/* Monumental Feature Title */}
      <h2
        style={{
          fontSize: 'clamp(2.5rem, 4.2vw, 4.25rem)',
          fontWeight: 800,
          letterSpacing: '-0.035em',
          lineHeight: 0.98,
          marginBottom: '1.75rem',
          color: 'var(--text-primary)',
        }}
      >
        {feature.title}
      </h2>

      {/* Description */}
      <p
        style={{
          fontSize: 'clamp(1.05rem, 1.25vw, 1.25rem)',
          lineHeight: 1.65,
          color: 'var(--text-secondary)',
          marginBottom: '2.25rem',
        }}
      >
        {feature.description}
      </p>

      {/* Editorial Capabilities / Deliverables List */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '1.5rem',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '0.25rem',
          }}
        >
          {'// KEY DELIVERABLES'}
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem 1.5rem',
          }}
        >
          {feature.deliverables.map((item) => (
            <div
              key={item}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: 'var(--text-primary)',
              }}
            >
              <span
                style={{
                  width: '3px',
                  height: '3px',
                  backgroundColor: 'var(--accent-light)',
                  display: 'inline-block',
                }}
              />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};
