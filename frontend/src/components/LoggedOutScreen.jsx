import React, { useState, useEffect } from 'react';
import { Check, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

export default function LoggedOutScreen({ onLoginAgain, onGoHome, theme = 'dark', onToggleTheme }) {
  const logoVariant = theme === 'dark' ? 'white' : 'dark';
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    if (!onGoHome) return;

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0));
    }, 900);

    const redirectTimer = setTimeout(() => {
      onGoHome();
    }, 2600);

    return () => {
      clearInterval(countdown);
      clearTimeout(redirectTimer);
    };
  }, [onGoHome]);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        backgroundImage: 'radial-gradient(var(--dot-color) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Brand */}
      <div
        style={{
          position: 'absolute',
          top: '28px',
          left: '36px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          cursor: onGoHome ? 'pointer' : 'default'
        }}
        onClick={onGoHome}
      >
        <Logo size={28} variant={logoVariant} />
        <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-pure)' }}>
          CypherVault
        </span>
      </div>

      {/* Top Right Theme Toggle */}
      <div style={{ position: 'absolute', top: '28px', right: '36px' }}>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
      </div>

      {/* Centered Card */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '20px',
          padding: '44px 40px',
          maxWidth: '440px',
          width: '100%',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: 'var(--cta-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--cta-text)',
            marginBottom: '20px',
            animation: 'cvScaleUp 0.3s ease-out'
          }}
        >
          <Check style={{ width: '36px', height: '36px', strokeWidth: 3 }} />
        </div>

        <h1 style={{ fontSize: '25px', fontWeight: '800', color: 'var(--text-pure)', marginBottom: '8px' }}>
          You have been logged out
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.5' }}>
          Thank you for using CypherVault. Your encryption keys and active session have been cleared safely.
        </p>

        {/* Smooth Auto-Redirect Progress */}
        <div style={{ width: '100%', marginBottom: '24px' }}>
          <div style={{ width: '100%', height: '5px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden', marginBottom: '8px' }}>
            <div
              style={{
                height: '100%',
                background: 'var(--cta-bg)',
                borderRadius: '999px',
                animation: 'cvProgressSlide 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards'
              }}
            />
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
            Returning to landing page in {Math.max(1, secondsLeft)}s...
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', width: '100%' }}>
          <button
            type="button"
            onClick={onLoginAgain}
            className="cv-btn cv-btn-navy cv-btn-lg"
            style={{ width: '100%', borderRadius: '10px' }}
          >
            Login Again
          </button>

          {onGoHome && (
            <button
              type="button"
              onClick={onGoHome}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: '600'
              }}
            >
              <ArrowLeft style={{ width: '13px', height: '13px' }} />
              <span>Return to Landing Page Now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
