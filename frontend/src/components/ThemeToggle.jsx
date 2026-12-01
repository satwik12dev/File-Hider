import React from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ theme = 'dark', onToggle, compact = false }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="cv-btn cv-btn-outline cv-btn-sm"
      style={{
        padding: compact ? '7px' : '7px 12px',
        borderRadius: '9px',
        fontSize: '12.5px',
        gap: '6px'
      }}
    >
      {isDark ? (
        <Sun style={{ width: '15px', height: '15px' }} />
      ) : (
        <Moon style={{ width: '15px', height: '15px' }} />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
