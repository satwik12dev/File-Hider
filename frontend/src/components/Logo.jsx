import React from 'react';

/**
 * CypherVault Official Shield Logo
 * Matches the exact shield with keyhole lock emblem from the template.
 */
export default function Logo({ size = 28, variant = 'blue', className = '' }) {
  // variant: 'blue' (navy shield with white lock) or 'white' (white shield with dark lock)
  const shieldFill = variant === 'white' ? '#ffffff' : '#0b1a30';
  const lockColor = variant === 'white' ? '#0b1a30' : '#ffffff';
  const strokeColor = variant === 'white' ? '#ffffff' : '#1d3b6a';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      aria-label="CypherVault Logo"
    >
      {/* Outer Shield Path */}
      <path
        d="M20 2L36 7.5V20C36 30.5 29.2 39.5 20 42C10.8 39.5 4 30.5 4 20V7.5L20 2Z"
        fill={shieldFill}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      
      {/* Inner Lock Shackle */}
      <path
        d="M15 19V15.5C15 12.74 17.24 10.5 20 10.5C22.76 10.5 25 12.74 25 15.5V19"
        stroke={lockColor}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Lock Body */}
      <rect
        x="13"
        y="19"
        width="14"
        height="11"
        rx="2.5"
        fill={lockColor}
      />

      {/* Keyhole */}
      <circle
        cx="20"
        cy="23.5"
        r="1.5"
        fill={shieldFill}
      />
      <path
        d="M20 24.5V27"
        stroke={shieldFill}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
