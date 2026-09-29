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
        gap: '0.85rem',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.725rem',
        fontWeight: 700,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: 'var(--accent-light)',
        marginBottom: '1.75rem',
      }}
    >
      <span
        style={{
          width: '5px',
          height: '5px',
          backgroundColor: 'var(--accent)',
          borderRadius: '1px',
          boxShadow: '0 0 10px var(--accent-glow)',
          display: 'inline-block',
        }}
      />
      <span>
        {number && (
          <span style={{ color: 'var(--text-muted)', marginRight: '0.65rem' }}>
            [{number}]
          </span>
        )}
        {label}
      </span>
    </div>
  );
};
