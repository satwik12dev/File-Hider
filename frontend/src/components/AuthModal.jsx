import React, { useState, useEffect } from 'react';
import { Mail, X } from 'lucide-react';
import Logo from './Logo';
import { sendOtpApi, loginApi, signupApi } from '../services/api';

export default function AuthModal({
  isOpen,
  onClose,
  initialMode = 'login',
  onAuthSuccess,
  onShowToast
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setStep('credentials');
      setOtp(['', '', '', '']);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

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
      // Keep OTP completely empty for manual entry from email
      setOtp(['', '', '', '']);
      onShowToast?.(`Verification code sent to ${trimmedEmail}`, 'success');
      setStep('otp');
    } catch (err) {
      onShowToast?.(err.message || 'Failed to send code', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('').trim();
    if (otpCode.length !== 4) {
      onShowToast?.('Please enter the 4-digit code', 'error');
      return;
    }

    setLoading(true);
    try {
      let userData;
      if (mode === 'signup') {
        userData = await signupApi({ email: email.trim(), otp: otpCode, name: name.trim() });
      } else {
        userData = await loginApi({ email: email.trim(), otp: otpCode });
      }

      onShowToast?.(`Welcome back, ${userData.name || 'Satwik'}!`, 'success');
      onAuthSuccess({
        email: userData.email || email.trim(),
        name: userData.name || name.trim() || email.split('@')[0],
        token: userData.token || null
      });
      onClose();
    } catch (err) {
      onShowToast?.(err.message || 'Invalid verification code', 'error');
      setOtp(['', '', '', '']);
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
      const nextIdx = Math.min(pasted.length, 3);
      document.getElementById(`cv-modal-otp-${nextIdx}`)?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = clean.slice(-1);
    setOtp(newOtp);

    if (clean && index < 3) {
      document.getElementById(`cv-modal-otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`cv-modal-otp-${index - 1}`)?.focus();
    }
  };

  return (
    <div
      className="modal-overlay-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="cv-split-auth-card">
        {/* Left Dark Navy Pane */}
        <div className="cv-auth-navy-pane">
          <Logo size={80} variant="white" />
          <h2 style={{ fontSize: '26px', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff' }}>
            CypherVault
          </h2>
          <p style={{ fontSize: '13.5px', color: '#94a3b8', maxWidth: '200px' }}>
            Secure Your Digital World
          </p>
        </div>

        {/* Right Form Pane */}
        <div className="cv-auth-form-pane">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <X style={{ width: '18px', height: '18px' }} />
            </button>
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--cv-navy)', marginBottom: '4px' }}>
            {step === 'otp' ? 'Enter Code' : mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>
            {step === 'otp'
              ? `Verification code sent to ${email}`
              : mode === 'login'
                ? 'Sign in to your vault with passwordless OTP'
                : 'Register for a new encrypted vault'}
          </p>

          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {mode === 'signup' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Satwik Saxena"
                    className="cv-input"
                    required
                    autoFocus
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
                  Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail style={{ width: '16px', height: '16px', position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="satwik@example.com"
                    className="cv-input"
                    style={{ paddingLeft: '38px' }}
                    required
                    autoFocus={mode === 'login'}
                  />
                </div>
              </div>

              {/* Remember Me */}
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '12.5px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', cursor: 'pointer' }}>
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
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px', marginTop: '6px' }}
              >
                {loading
                  ? 'Sending Code...'
                  : mode === 'signup'
                    ? 'Get Verification Code'
                    : 'Send Verification Code'}
              </button>

              <div style={{ textAlign: 'center', fontSize: '13px', color: '#64748b', marginTop: '10px' }}>
                {mode === 'login' ? (
                  <>
                    Don't have an account?{' '}
                    <span onClick={() => setMode('signup')} style={{ color: 'var(--cv-navy)', fontWeight: '700', cursor: 'pointer' }}>
                      Sign Up
                    </span>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <span onClick={() => setMode('login')} style={{ color: 'var(--cv-navy)', fontWeight: '700', cursor: 'pointer' }}>
                      Sign In
                    </span>
                  </>
                )}
              </div>
            </form>
          ) : (
            /* OTP Form */
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', margin: '8px 0' }}>
                {otp.map((val, idx) => (
                  <input
                    key={idx}
                    id={`cv-modal-otp-${idx}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={val}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    autoFocus={idx === 0}
                    style={{
                      width: '48px',
                      height: '52px',
                      textAlign: 'center',
                      fontSize: '22px',
                      fontWeight: '700',
                      border: val ? '2px solid var(--cv-navy)' : '2px solid #cbd5e1',
                      borderRadius: '8px',
                      outline: 'none',
                      color: 'var(--cv-navy)',
                      background: '#ffffff'
                    }}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || otp.join('').length !== 4}
                className="cv-btn cv-btn-navy"
                style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px' }}
              >
                {loading ? 'Verifying Code...' : 'Authorize & Enter Vault'}
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px' }}>
                <span
                  onClick={() => {
                    setStep('credentials');
                    setOtp(['', '', '', '']);
                  }}
                  style={{ color: '#64748b', cursor: 'pointer' }}
                >
                  ← Change Email
                </span>
                <span
                  onClick={handleCredentialsSubmit}
                  style={{ color: 'var(--cv-navy)', fontWeight: '600', cursor: 'pointer' }}
                >
                  Resend Code
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
