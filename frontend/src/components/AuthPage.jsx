import React, { useState } from 'react';
import { Mail, ArrowLeft, ShieldCheck, KeyRound, Sparkles } from 'lucide-react';
import Logo from './Logo';
import { sendOtpApi, loginApi, signupApi } from '../services/api';

export default function AuthPage({
  initialMode = 'login',
  onAuthSuccess,
  onBackToHome,
  onShowToast
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      onShowToast?.('Please enter a valid email address', 'error');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      onShowToast?.('Please enter your full name', 'error');
      return;
    }

    setLoading(true);
    try {
      await sendOtpApi({ email: trimmedEmail, mode, name: name.trim() });
      setOtp(['', '', '', '']);
      onShowToast?.(`Verification code sent to ${trimmedEmail}`, 'success');
      setStep('otp');
    } catch (err) {
      onShowToast?.(err.message || 'Failed to send verification code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('').trim();
    if (otpCode.length !== 4) {
      onShowToast?.('Please enter the complete 4-digit verification code', 'error');
      return;
    }

    setLoading(true);
    setRedirecting(true);
    try {
      let userData;
      if (mode === 'signup') {
        userData = await signupApi({ email: email.trim(), otp: otpCode, name: name.trim() });
      } else {
        userData = await loginApi({ email: email.trim(), otp: otpCode });
      }

      onShowToast?.('Identity verified! Redirecting to Vault...', 'success');
      setTimeout(() => {
        onAuthSuccess?.({
          email: userData.email || email.trim(),
          name: userData.name || name.trim() || email.split('@')[0],
          token: userData.token || 'cv-session-' + Date.now()
        });
      }, 500);
    } catch (err) {
      onShowToast?.(err.message || 'Invalid verification code', 'error');
      setRedirecting(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, val) => {
    const clean = val.replace(/\D/g, '');

    if (clean.length > 1) {
      const pasted = clean.slice(0, 4).split('');
      const newOtp = ['', '', '', ''];
      pasted.forEach((ch, i) => {
        if (i < 4) newOtp[i] = ch;
      });
      setOtp(newOtp);
      const focusTarget = Math.min(pasted.length, 3);
      document.getElementById(`cv-auth-otp-${focusTarget}`)?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = clean.slice(-1);
    setOtp(newOtp);

    if (clean && index < 3) {
      const nextInput = document.getElementById(`cv-auth-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`cv-auth-otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  return (
    <div className="cv-fullscreen-auth">
      {/* Left Full-Height Deep Navy Brand Pane */}
      <div className="cv-auth-left-panel">
        {/* Top Brand + Back Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Logo size={30} variant="white" />
            <span style={{ fontSize: '19px', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff' }}>
              CypherVault
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToHome}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              borderRadius: '9px',
              padding: '8px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '12.5px',
              fontWeight: '600',
              color: '#e2e8f0',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft style={{ width: '14px', height: '14px' }} />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Center Hero Content */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '18px', maxWidth: '420px', zIndex: 2 }}>
          <Logo size={88} variant="white" />
          <h1 style={{ fontSize: '38px', fontWeight: '800', letterSpacing: '-0.03em', lineHeight: 1.12, color: '#ffffff' }}>
            Secure Your<br />Digital World.
          </h1>
          <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: '1.6' }}>
            Access your private 2 GB encrypted vault, hide files directly from your PC disk, and view or restore any format anytime.
          </p>

          <div
            style={{
              marginTop: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              width: '100%',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '18px 20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#e2e8f0' }}>
              <ShieldCheck style={{ width: '16px', height: '16px', color: '#38bdf8', flexShrink: 0 }} />
              <span>Zero-password OTP authentication</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#e2e8f0' }}>
              <KeyRound style={{ width: '16px', height: '16px', color: '#38bdf8', flexShrink: 0 }} />
              <span>One-time verification code sent to your email</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#e2e8f0' }}>
              <Sparkles style={{ width: '16px', height: '16px', color: '#38bdf8', flexShrink: 0 }} />
              <span>AES-256-GCM encryption with local disk wipe</span>
            </div>
          </div>
        </div>

        {/* Bottom Footer Note */}
        <div style={{ fontSize: '12px', color: '#64748b', zIndex: 2 }}>
          CypherVault Enclave • Protected by AES-256-GCM
        </div>

        {/* Subtle Architectural Circle Accent */}
        <div
          style={{
            position: 'absolute',
            bottom: '-120px',
            right: '-120px',
            width: '340px',
            height: '340px',
            borderRadius: '50%',
            background: 'var(--cv-navy-light)',
            opacity: 0.35,
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* Right Full-Height Form Pane */}
      <div className="cv-auth-right-panel">
        <div className="cv-auth-form-card">
          {redirecting ? (
            <div className="cv-page-transition" style={{ textAlign: 'center', padding: '44px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px',
                  background: 'var(--cv-blue-subtle)',
                  border: '1px solid #bfdbfe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--cv-navy)'
                }}
              >
                <ShieldCheck style={{ width: '30px', height: '30px' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--cv-navy)', letterSpacing: '-0.02em' }}>
                  Unlocking Your Vault
                </h3>
                <p style={{ fontSize: '13.5px', color: '#64748b', marginTop: '4px' }}>
                  Verifying session and loading encrypted files...
                </p>
              </div>
              <div style={{ width: '100%', maxWidth: '260px', height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden', marginTop: '4px' }}>
                <div className="cv-progress-animate" style={{ height: '100%', background: 'var(--cv-navy)', borderRadius: '999px' }} />
              </div>
              <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--cv-blue)' }}>
                AES-256-GCM Session Authenticated
              </span>
            </div>
          ) : (
            <>
              {/* Mode Switcher Pills */}
              {step === 'credentials' && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    background: '#f1f5f9',
                    padding: '4px',
                    borderRadius: '11px',
                    marginBottom: '26px'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '13.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      background: mode === 'login' ? '#ffffff' : 'transparent',
                      color: mode === 'login' ? 'var(--cv-navy)' : '#64748b',
                      boxShadow: mode === 'login' ? '0 2px 6px rgba(11,26,48,0.08)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('signup')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: 'none',
                      fontSize: '13.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      background: mode === 'signup' ? '#ffffff' : 'transparent',
                      color: mode === 'signup' ? 'var(--cv-navy)' : '#64748b',
                      boxShadow: mode === 'signup' ? '0 2px 6px rgba(11,26,48,0.08)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Create Account
                  </button>
                </div>
              )}

              <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--cv-navy)', marginBottom: '6px', letterSpacing: '-0.02em' }}>
                {step === 'otp' ? 'Enter Passcode' : mode === 'login' ? 'Welcome Back' : 'Create Your Vault'}
              </h2>
              <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '26px' }}>
                {step === 'otp'
                  ? `Enter the 4-digit code sent to ${email}`
                  : mode === 'login'
                    ? 'Enter your email to receive a secure login code'
                    : 'Register with your email to access CypherVault'}
              </p>

              {step === 'credentials' ? (
                <form onSubmit={handleCredentialsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {mode === 'signup' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Satwik Saxena"
                        className="cv-input"
                        style={{ padding: '11px 14px' }}
                        required
                        autoFocus
                      />
                    </div>
                  )}

                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
                      Email Address
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail style={{ width: '16px', height: '16px', position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="satwik@example.com"
                        className="cv-input"
                        style={{ padding: '11px 14px 11px 40px' }}
                        required
                        autoFocus={mode === 'login'}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', fontSize: '13px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        style={{ accentColor: 'var(--cv-navy)' }}
                      />
                      <span>Remember this device</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="cv-btn cv-btn-navy"
                    style={{ width: '100%', padding: '13px', fontSize: '14.5px', borderRadius: '10px', marginTop: '4px' }}
                  >
                    {loading
                      ? 'Sending Verification Code...'
                      : mode === 'signup'
                        ? 'Get Verification Code'
                        : 'Send Verification Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="cv-otp-row">
                    {otp.map((val, idx) => (
                      <input
                        key={idx}
                        id={`cv-auth-otp-${idx}`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={val}
                        placeholder="•"
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        autoFocus={idx === 0}
                        className={`cv-otp-box ${val ? 'filled' : ''}`}
                      />
                    ))}
                  </div>

                  <p style={{ fontSize: '12.5px', color: '#64748b', textAlign: 'center' }}>
                    Check your email inbox and enter the 4-digit verification code.
                  </p>

                  <button
                    type="submit"
                    disabled={loading || otp.join('').length !== 4}
                    className="cv-btn cv-btn-navy"
                    style={{ width: '100%', padding: '13px', fontSize: '14.5px', borderRadius: '10px' }}
                  >
                    {loading ? 'Verifying Code...' : 'Authorize & Enter Vault'}
                  </button>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginTop: '4px' }}>
                    <span
                      onClick={() => {
                        setStep('credentials');
                        setOtp(['', '', '', '']);
                      }}
                      style={{ color: '#64748b', cursor: 'pointer', fontWeight: '500' }}
                    >
                      ← Change Email
                    </span>
                    <span
                      onClick={handleCredentialsSubmit}
                      style={{ color: 'var(--cv-navy)', fontWeight: '700', cursor: 'pointer' }}
                    >
                      Resend Code
                    </span>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
