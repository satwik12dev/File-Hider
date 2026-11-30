import React from 'react';
import { Check, ArrowLeft } from 'lucide-react';
import Logo from './Logo';

export default function LoggedOutScreen({ onLoginAgain, onGoHome }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f4f7fc',
        backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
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
        <Logo size={28} />
        <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--cv-navy)' }}>
          CypherVault
        </span>
      </div>

      {/* Centered Card */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '20px',
          padding: '44px 40px',
          maxWidth: '440px',
          width: '100%',
          boxShadow: '0 20px 45px -12px rgba(11, 26, 48, 0.14)',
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
            background: '#eff6ff',
            border: '3px solid var(--cv-navy)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--cv-navy)',
            marginBottom: '20px',
            animation: 'cvScaleUp 0.3s ease-out'
          }}
        >
          <Check style={{ width: '36px', height: '36px', strokeWidth: 3 }} />
        </div>

        <h1 style={{ fontSize: '25px', fontWeight: '800', color: 'var(--cv-navy)', marginBottom: '8px' }}>
          You have been logged out
        </h1>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '28px', lineHeight: '1.5' }}>
          Thank you for using CypherVault. Your encryption keys and active session have been cleared safely.
        </p>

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
                color: '#64748b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: '600'
              }}
            >
              <ArrowLeft style={{ width: '13px', height: '13px' }} />
              <span>Return to Landing Page</span>
            </button>
          )}
        </div>
      </div>

      <div className="cv-wave-bottom" />
    </div>
  );
}
