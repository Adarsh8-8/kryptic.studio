import React from 'react';

interface SectionLabelProps {
  label: string;
  number?: string;
  className?: string;
}

export const SectionLabel: React.FC<SectionLabelProps> = ({
  label,
  number,
  className = '',
}) => {
  return (
    <div
      className={`section-label ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.75rem',
        textTransform: 'uppercase',
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.18em',
        color: 'var(--accent)',
        marginBottom: '1.25rem',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: 'var(--accent)',
          display: 'inline-block',
          boxShadow: '0 0 10px var(--accent-glow)',
        }}
      />
      <span>
        {number && <span style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }}>{number}</span>}
        {label}
      </span>
    </div>
  );
};
