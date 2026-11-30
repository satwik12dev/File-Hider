import React, { useState } from 'react';
import {
  ArrowRight, ShieldCheck, Zap, Cloud, FileText, Image as ImageIcon,
  Lock, Trash2, KeyRound, Play, CheckCircle2, ChevronDown, ChevronUp
} from 'lucide-react';
import Logo from './Logo';

export default function GuestHero({ onOpenAuth }) {
  const [activeFaq, setActiveFaq] = useState(0);
  const [demoStep, setDemoStep] = useState(1);
  const [demoRunning, setDemoRunning] = useState(false);

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const runLiveSimulation = () => {
    if (demoRunning) return;
    setDemoRunning(true);
    let s = 1;
    setDemoStep(1);

    const interval = setInterval(() => {
      s++;
      if (s <= 4) {
        setDemoStep(s);
      } else {
        clearInterval(interval);
        setDemoRunning(false);
      }
    }, 900);
  };

  const faqs = [
    {
      q: 'Does CypherVault actually delete files from my hard drive?',
      a: 'Yes. When you conceal a file, CypherVault encrypts the data with AES-256-GCM into your vault and overwrites + unlinks the original file from your local disk.'
    },
    {
      q: 'How do I view or restore a hidden file back to my computer?',
      a: 'Sign in to your CypherVault Dashboard, click "View" on any file to inspect its decrypted contents directly in the browser, or click "Restore" to write it back to your PC.'
    },
    {
      q: 'Which file types can I hide and view?',
      a: 'Any file type — PDFs, images, videos, audio, documents, code files, archives, and binary files. Every hidden file can be inspected or downloaded anytime.'
    },
    {
      q: 'Do I need to remember a complex master password?',
      a: 'No. CypherVault uses one-time 4-digit verification codes sent directly to your email, eliminating vulnerable master passwords.'
    }
  ];

  return (
    <div className="cv-landing-page">
      {/* 1. Sticky Frosted Navbar */}
      <nav className="cv-landing-nav">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Logo size={32} />
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--cv-navy)', letterSpacing: '-0.02em' }}>
            CypherVault
          </span>
        </div>

        <ul className="cv-landing-links">
          <li><a href="#demo" className="cv-landing-link">Live Demo</a></li>
          <li><a href="#features" className="cv-landing-link">Features</a></li>
          <li><a href="#security" className="cv-landing-link">Security</a></li>
          <li><a href="#faq" className="cv-landing-link">FAQ</a></li>
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="cv-btn cv-btn-outline cv-btn-md"
            onClick={() => onOpenAuth('login')}
            style={{ borderRadius: '20px', padding: '8px 18px' }}
          >
            Sign In
          </button>
          <button
            type="button"
            className="cv-btn cv-btn-navy cv-btn-md"
            onClick={() => onOpenAuth('signup')}
            style={{ borderRadius: '20px', padding: '8px 20px' }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* 2. Main Hero */}
      <main className="cv-landing-hero">
        {/* Left Column */}
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 13px',
              borderRadius: '999px',
              background: 'var(--cv-blue-subtle)',
              border: '1px solid #bfdbfe',
              color: 'var(--cv-blue)',
              fontSize: '12px',
              fontWeight: '700',
              marginBottom: '20px'
            }}
          >
            <ShieldCheck style={{ width: '14px', height: '14px' }} />
            <span>Zero-Knowledge File Enclave • 2 GB Free Vault</span>
          </div>

          <h1 className="cv-hero-title">
            Your Files.<br />
            Our Security.
          </h1>
          <p className="cv-hero-subhead">
            Hide, encrypt, and manage sensitive files with AES-256-GCM protection. Wipe local disk traces in one click and view or restore any file anytime.
          </p>

          <div className="cv-hero-actions">
            <button
              type="button"
              className="cv-btn cv-btn-navy cv-btn-lg"
              onClick={() => onOpenAuth('signup')}
              style={{ boxShadow: '0 8px 20px -4px rgba(11, 26, 48, 0.25)' }}
            >
              <span>Create Free Vault</span>
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>

            <button
              type="button"
              className="cv-btn cv-btn-outline cv-btn-lg"
              onClick={() => {
                const el = document.getElementById('demo');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              See How It Works
            </button>
          </div>

          {/* 3-Item Feature Strip */}
          <div className="cv-feature-strip">
            <div className="cv-strip-item">
              <ShieldCheck style={{ width: '18px', height: '18px', color: 'var(--cv-blue)' }} />
              <span>AES-256 Encryption</span>
            </div>
            <div className="cv-strip-item">
              <Zap style={{ width: '18px', height: '18px', color: 'var(--cv-blue)' }} />
              <span>Instant Disk Wipe</span>
            </div>
            <div className="cv-strip-item">
              <Cloud style={{ width: '18px', height: '18px', color: 'var(--cv-blue)' }} />
              <span>Universal File Viewer</span>
            </div>
          </div>
        </div>

        {/* Right Column: shadcn-style Enclave Showcase Window */}
        <div className="cv-hero-graphic" style={{ boxShadow: '0 20px 50px -15px rgba(11, 26, 48, 0.14)' }}>
          <div
            style={{
              position: 'absolute',
              top: '14px',
              left: '16px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 12px',
              background: 'rgba(255, 255, 255, 0.88)',
              backdropFilter: 'blur(6px)',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              fontSize: '11px',
              fontWeight: '600',
              color: '#475569'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
              <span>CypherVault Enclave</span>
            </div>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', color: 'var(--cv-navy)' }}>AES-256-GCM</span>
          </div>

          <div
            style={{
              position: 'relative',
              width: '168px',
              height: '198px',
              marginTop: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'drop-shadow(0 22px 32px rgba(11, 26, 48, 0.22))'
            }}
          >
            <Logo size={168} />
          </div>

          <div className="cv-floating-file-pill" style={{ top: '68px', left: '20px' }}>
            <div className="cv-file-badge cv-badge-pdf" style={{ width: '30px', height: '30px' }}>
              <FileText style={{ width: '15px', height: '15px' }} />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: '700' }}>Project_Report.pdf</div>
              <div style={{ fontSize: '10.5px', color: '#64748b' }}>2.4 MB • Encrypted</div>
            </div>
          </div>

          <div className="cv-floating-file-pill" style={{ top: '76px', right: '20px', animationDelay: '1.3s' }}>
            <div className="cv-file-badge cv-badge-img" style={{ width: '30px', height: '30px' }}>
              <ImageIcon style={{ width: '15px', height: '15px' }} />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: '700' }}>Design_Mockup.png</div>
              <div style={{ fontSize: '10.5px', color: '#64748b' }}>1.2 MB • Wiped from PC</div>
            </div>
          </div>

          <div className="cv-floating-file-pill" style={{ bottom: '30px', left: '34px', animationDelay: '2.2s' }}>
            <div className="cv-file-badge cv-badge-doc" style={{ width: '30px', height: '30px' }}>
              <Lock style={{ width: '15px', height: '15px' }} />
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: '700' }}>Private_Keys.txt</div>
              <div style={{ fontSize: '10.5px', color: '#64748b' }}>14 KB • Sealed</div>
            </div>
          </div>
        </div>
      </main>

      {/* 3. Interactive Live Simulation Section */}
      <section id="demo" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '72px 48px' }}>
        <div style={{ maxWidth: '1040px', margin: '0 auto', textAlign: 'center' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--cv-blue)', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Interactive Workflow
          </span>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--cv-navy)', marginTop: '6px', letterSpacing: '-0.02em' }}>
            See How File Concealment Works
          </h2>
          <p style={{ fontSize: '14.5px', color: '#64748b', maxWidth: '580px', margin: '10px auto 36px' }}>
            Watch how CypherVault encrypts your file and removes the original from your PC drive in four clean steps.
          </p>

          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '18px',
              boxShadow: '0 10px 30px -10px rgba(11, 26, 48, 0.08)',
              padding: '30px',
              textAlign: 'left'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'var(--cv-navy)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText style={{ width: '20px', height: '20px' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '15.5px', fontWeight: '700', color: 'var(--cv-navy)' }}>
                    {demoStep === 1 && '1. Target File: C:\\Documents\\Q3_Financial_Audit.xlsx'}
                    {demoStep === 2 && '2. Encrypting with AES-256-GCM Cipher...'}
                    {demoStep === 3 && '3. Wiping Original File from Local Hard Drive...'}
                    {demoStep === 4 && '4. File Sealed Safely in CypherVault'}
                  </h4>
                  <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                    {demoStep === 1 && 'Unencrypted file waiting on local disk'}
                    {demoStep === 2 && 'Binary stream encrypted with authenticated key'}
                    {demoStep === 3 && 'Local disk copy overwritten and unlinked'}
                    {demoStep === 4 && 'Ready to view or restore anytime from your dashboard'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="cv-btn cv-btn-navy cv-btn-md"
                onClick={runLiveSimulation}
                disabled={demoRunning}
                style={{ borderRadius: '10px' }}
              >
                <Play style={{ width: '14px', height: '14px' }} />
                <span>{demoRunning ? 'Simulating...' : 'Simulate Workflow'}</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
              {[
                { num: 1, title: 'Select File', state: 'Target on PC', icon: <FileText style={{ width: '16px', height: '16px' }} /> },
                { num: 2, title: 'AES-256 Cipher', state: 'Encrypted Stream', icon: <Lock style={{ width: '16px', height: '16px' }} /> },
                { num: 3, title: 'Disk Wipe', state: 'Removed from PC', icon: <Trash2 style={{ width: '16px', height: '16px' }} /> },
                { num: 4, title: 'Vault Enclave', state: 'Ready to View', icon: <ShieldCheck style={{ width: '16px', height: '16px' }} /> }
              ].map((step) => {
                const isActive = demoStep === step.num;
                const isPassed = demoStep > step.num;

                return (
                  <div
                    key={step.num}
                    style={{
                      padding: '18px',
                      borderRadius: '12px',
                      border: `1.5px solid ${isActive ? 'var(--cv-navy)' : isPassed ? '#10b981' : '#e2e8f0'}`,
                      background: isActive ? '#f8fafc' : isPassed ? '#ecfdf5' : '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: isPassed ? '#10b981' : isActive ? 'var(--cv-navy)' : '#94a3b8' }}>
                        0{step.num}
                      </span>
                      <span style={{ color: isPassed ? '#10b981' : isActive ? 'var(--cv-navy)' : '#94a3b8' }}>
                        {isPassed ? <CheckCircle2 style={{ width: '16px', height: '16px' }} /> : step.icon}
                      </span>
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--cv-navy)' }}>{step.title}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b' }}>{step.state}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Three Feature Cards */}
      <section id="features" style={{ maxWidth: '1140px', margin: '0 auto', padding: '76px 24px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--cv-blue)', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Core Capabilities
          </span>
          <h2 style={{ fontSize: '32px', fontWeight: '800', color: 'var(--cv-navy)', marginTop: '6px', letterSpacing: '-0.02em' }}>
            Built for Maximum Privacy & Simplicity
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          <div className="cv-hover-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: 'var(--cv-blue-subtle)', color: 'var(--cv-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock style={{ width: '22px', height: '22px' }} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--cv-navy)' }}>AES-256-GCM Encryption</h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.6' }}>
              Every hidden file is encrypted with authenticated 256-bit keys before storage, keeping sensitive documents unreadable to outsiders.
            </p>
          </div>

          <div className="cv-hover-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Trash2 style={{ width: '22px', height: '22px' }} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--cv-navy)' }}>Local Disk Wiping</h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.6' }}>
              Overwrites and removes source files from your PC folder after encrypting into the vault, leaving zero local clutter behind.
            </p>
          </div>

          <div className="cv-hover-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <KeyRound style={{ width: '22px', height: '22px' }} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--cv-navy)' }}>Passwordless OTP Access</h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: '1.6' }}>
              Sign in securely with one-time email verification codes — no master passwords to forget, reuse, or leak.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Deep Navy Security Highlight Banner */}
      <section id="security" style={{ padding: '0 24px 72px', width: '100%' }}>
        <div
          style={{
            maxWidth: '1140px',
            margin: '0 auto',
            background: 'var(--cv-navy)',
            borderRadius: '20px',
            padding: '48px 44px',
            color: '#ffffff',
            display: 'grid',
            gridTemplateColumns: '1.2fr 0.8fr',
            gap: '36px',
            alignItems: 'center',
            boxShadow: '0 20px 40px -15px rgba(11, 26, 48, 0.35)'
          }}
        >
          <div>
            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Security Guarantee
            </span>
            <h2 style={{ fontSize: '30px', fontWeight: '800', marginTop: '8px', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              2 GB Private Encrypted Vault.<br />Ready in Seconds.
            </h2>
            <p style={{ fontSize: '14px', color: '#cbd5e1', marginTop: '12px', lineHeight: '1.6', maxWidth: '480px' }}>
              Hide PDFs, photos, videos, documents, and archives. View any file directly inside your vault or restore it back to your computer whenever you want.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              style={{
                marginTop: '24px',
                background: '#ffffff',
                color: 'var(--cv-navy)',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>Start Using CypherVault</span>
              <ArrowRight style={{ width: '16px', height: '16px' }} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            {[
              { val: '256-Bit', label: 'AES-GCM Cipher' },
              { val: '2 GB', label: 'Per Account Quota' },
              { val: '0', label: 'Master Passwords' },
              { val: '100%', label: 'All File Formats' }
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  padding: '18px'
                }}
              >
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#ffffff' }}>{item.val}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ Accordion Section */}
      <section id="faq" style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0', padding: '68px 24px' }}>
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--cv-navy)' }}>Frequently Asked Questions</h2>
            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>Everything you need to know about CypherVault.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  style={{
                    width: '100%',
                    padding: '17px 20px',
                    textAlign: 'left',
                    background: 'none',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '14.5px',
                    fontWeight: '600',
                    color: 'var(--cv-navy)',
                    cursor: 'pointer'
                  }}
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? (
                    <ChevronUp style={{ width: '18px', height: '18px', color: 'var(--cv-navy)' }} />
                  ) : (
                    <ChevronDown style={{ width: '18px', height: '18px', color: '#94a3b8' }} />
                  )}
                </button>
                {activeFaq === idx && (
                  <div style={{ padding: '0 20px 18px 20px', fontSize: '13.5px', color: '#64748b', lineHeight: '1.6', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '28px 48px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Logo size={24} />
            <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--cv-navy)' }}>CypherVault</span>
            <span style={{ fontSize: '12px', color: '#94a3b8' }}>• Encrypted File Enclave</span>
          </div>

          <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#64748b' }}>
            <a href="#demo" style={{ color: 'inherit', textDecoration: 'none' }}>Live Demo</a>
            <a href="#features" style={{ color: 'inherit', textDecoration: 'none' }}>Features</a>
            <a href="#security" style={{ color: 'inherit', textDecoration: 'none' }}>Security</a>
            <a href="#faq" style={{ color: 'inherit', textDecoration: 'none' }}>FAQ</a>
            <span onClick={() => onOpenAuth('login')} style={{ color: 'var(--cv-navy)', fontWeight: '600', cursor: 'pointer' }}>Sign In</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
