import React, { useState } from 'react';
import { X, Copy, Check, FileText } from 'lucide-react';

export default function ShareModal({ file, isOpen, onClose, onShowToast }) {
  const [copied, setCopied] = useState(false);
  const [expiry, setExpiry] = useState('7 Days');
  const [permission, setPermission] = useState('view'); // 'view' | 'download'

  if (!isOpen || !file) return null;

  const shareLink = `https://cyphervault.com/share/${file.id || 'abc123'}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareLink);
    setCopied(true);
    onShowToast?.('Share link copied to clipboard', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="modal-overlay-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="clean-modal-box" style={{ maxWidth: '460px', padding: '28px' }}>
        <div className="modal-header-clean">
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--cv-navy)' }}>Share File</h2>
            <p style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>Share your file securely with others.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Target File Card (from Bottom-Left screen) */}
        <div style={{ padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', gap: '12px', margin: '14px 0 20px' }}>
          <div className="cv-file-badge cv-badge-pdf" style={{ width: '32px', height: '32px' }}>
            <FileText style={{ width: '16px', height: '16px' }} />
          </div>
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--cv-navy)' }}>{file.fileName || 'Project_Report.pdf'}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>2.4 MB • Encrypted Enclave Asset</div>
          </div>
        </div>

        {/* Share Link input */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
            Share Link
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              readOnly
              value={shareLink}
              className="cv-input"
              style={{ background: '#f8fafc', color: '#475569', fontSize: '12.5px' }}
            />
            <button
              type="button"
              className="cv-btn cv-btn-navy"
              onClick={handleCopy}
              style={{ padding: '8px 16px' }}
            >
              {copied ? <Check style={{ width: '14px', height: '14px' }} /> : <Copy style={{ width: '14px', height: '14px' }} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Access Expiry Dropdown */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--cv-navy)', marginBottom: '6px' }}>
            Access Expiry
          </label>
          <select
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            className="cv-input"
            style={{ fontSize: '13px' }}
          >
            <option value="24 Hours">24 Hours</option>
            <option value="7 Days">7 Days</option>
            <option value="30 Days">30 Days</option>
            <option value="Never">Never</option>
          </select>
        </div>

        {/* Permissions radio */}
        <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#475569', marginBottom: '24px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="radio"
              name="perm"
              checked={permission === 'view'}
              onChange={() => setPermission('view')}
              style={{ accentColor: 'var(--cv-navy)' }}
            />
            <span>View Only</span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
            <input
              type="radio"
              name="perm"
              checked={permission === 'download'}
              onChange={() => setPermission('download')}
              style={{ accentColor: 'var(--cv-navy)' }}
            />
            <span>Download Allowed</span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            onShowToast?.('Encrypted share link activated', 'success');
            onClose();
          }}
          className="cv-btn cv-btn-navy"
          style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px' }}
        >
          Create Share Link
        </button>
      </div>
    </div>
  );
}
