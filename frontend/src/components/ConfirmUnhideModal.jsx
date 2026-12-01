import React from 'react';
import { Unlock, X, ShieldAlert } from 'lucide-react';

export default function ConfirmUnhideModal({
  file,
  isOpen,
  onClose,
  onConfirm,
  loading
}) {
  if (!isOpen || !file) return null;

  return (
    <div
      className="modal-overlay-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="clean-modal-box">
        {/* Header */}
        <div className="modal-header-clean">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'var(--cta-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--cta-text)'
              }}
            >
              <Unlock style={{ width: '16px', height: '16px' }} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-pure)' }}>
                Restore & Unhide
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Decrypt and restore file to storage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '6px' }}>
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '8px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)'
            }}
          >
            <strong style={{ fontSize: '13.5px', color: 'var(--text-pure)', display: 'block' }}>
              {file.fileName || 'Encrypted File'}
            </strong>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
              {file.path || 'Vault Enclave Payload'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
              lineHeight: '1.4'
            }}
          >
            <ShieldAlert style={{ width: '16px', height: '16px', flexShrink: 0, marginTop: '2px', color: 'var(--text-pure)' }} />
            <span>
              Restoring will decrypt this file with your session key and return it to your local system or downloads folder.
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              className="cv-btn cv-btn-outline cv-btn-md"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="button"
              className="cv-btn cv-btn-navy cv-btn-md"
              onClick={onConfirm}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              <Unlock style={{ width: '14px', height: '14px' }} />
              <span>{loading ? 'Restoring...' : 'Confirm Restore'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
