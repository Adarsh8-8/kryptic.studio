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
        maxWidth: '520px',
        willChange: 'transform, opacity',
        pointerEvents: 'auto',
        ...style,
      }}
    >
      {/* Index & Subtitle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          marginBottom: '1rem',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 800,
            color: 'var(--accent)',
            letterSpacing: '0.04em',
          }}
        >
          {feature.index}
        </span>
        <span
          style={{
            width: '24px',
            height: '1px',
            backgroundColor: 'var(--border-subtle)',
          }}
        />
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {feature.subtitle}
        </span>
      </div>

      {/* Main Title */}
      <h2
        style={{
          fontSize: 'clamp(2rem, 3.5vw, 3.75rem)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.05,
          marginBottom: '1.5rem',
          color: 'var(--text-primary)',
        }}
      >
        {feature.title}
      </h2>

      {/* Detailed Description */}
      <p
        style={{
          fontSize: 'clamp(1rem, 1.15vw, 1.2rem)',
          lineHeight: 1.65,
          color: 'var(--text-secondary)',
          marginBottom: '2rem',
        }}
      >
        {feature.description}
      </p>

      {/* Deliverables / Capabilities */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        {feature.deliverables.map((item) => (
          <span
            key={item}
            style={{
              fontSize: '0.75rem',
              fontWeight: 500,
              letterSpacing: '0.05em',
              padding: '0.35rem 0.75rem',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '2px',
              color: 'var(--text-muted)',
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </article>
  );
};
