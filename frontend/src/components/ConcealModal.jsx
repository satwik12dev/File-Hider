import React, { useState } from 'react';
import { X, UploadCloud, FolderPlus, Clipboard, Lock, Info, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { hideByPathApi, hideUploadApi } from '../services/api';

export default function ConcealModal({
  isOpen,
  onClose,
  user,
  onSuccess,
  onShowToast
}) {
  const [tab, setTab] = useState('path'); // 'path' | 'upload'
  const [localPath, setLocalPath] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadWipePath, setUploadWipePath] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        const cleaned = text.trim().replace(/^["']|["']$/g, '');
        setLocalPath(cleaned);
        onShowToast?.('Path pasted from clipboard', 'info');
      } else {
        onShowToast?.('Clipboard is empty', 'warning');
      }
    } catch {
      onShowToast?.('Press Ctrl+V to paste your file path', 'info');
    }
  };

  const handleHideByPath = async (e) => {
    e.preventDefault();
    const cleanPath = localPath.trim().replace(/^["']|["']$/g, '');
    if (!cleanPath) {
      onShowToast?.('Please enter a local file path', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await hideByPathApi(cleanPath, user?.email);
      setLocalPath('');
      onShowToast?.(res.message || 'File encrypted and concealed in Drive', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      onShowToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleHideUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      onShowToast?.('Please select a file to conceal', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await hideUploadApi(selectedFile, user?.email, uploadWipePath.trim());
      setSelectedFile(null);
      setUploadWipePath('');
      onShowToast?.(res.message || 'File uploaded and encrypted into vault', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      onShowToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div
      className="modal-overlay-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="clean-modal-box" style={{ maxWidth: '480px' }}>
        {/* Header */}
        <div className="modal-header-clean">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderPlus style={{ width: '18px', height: '18px', color: 'var(--accent)' }} />
            <h3 style={{ fontSize: '16px', fontWeight: '500' }}>Add to FileHider Drive</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        {/* Tab switch */}
        <div className="google-tab-pills" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            className={`google-tab-pill ${tab === 'path' ? 'active' : ''}`}
            onClick={() => setTab('path')}
          >
            Local Path (Disk Wipe)
          </button>
          <button
            type="button"
            className={`google-tab-pill ${tab === 'upload' ? 'active' : ''}`}
            onClick={() => setTab('upload')}
          >
            File Upload
          </button>
        </div>

        {!user?.token && (
          <div className="google-notice-box" style={{ marginBottom: '16px' }}>
            <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0, marginTop: '1px' }} />
            <div>
              <strong>Offline Demo Mode:</strong> File records are stored in browser memory. Physical disk wiping from PC storage requires signing in to the Spring Boot backend.
            </div>
          </div>
        )}

        {tab === 'path' ? (
          <form onSubmit={handleHideByPath} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Enter the exact path of any file on your computer. It will be encrypted into your database vault and unlinked from disk.
            </p>

            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 1 }}>
                <Input
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                  placeholder="C:\Users\Documents\confidential.pdf"
                  required
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handlePasteClipboard}
                icon={<Clipboard style={{ width: '14px', height: '14px' }} />}
              >
                Paste
              </Button>
            </div>

            <div className="tip-banner">
              <Info style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              <span>Tip: Right-click any file in Windows Explorer, choose <strong>"Copy as path"</strong>, and click Paste.</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <Button type="button" variant="outline" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="md"
                disabled={loading}
                icon={<Lock style={{ width: '14px', height: '14px' }} />}
              >
                {loading ? 'Concealing...' : 'Conceal & Unlink'}
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleHideUpload} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Upload any document, image, or archive to store it as an AES-256 encrypted database payload.
            </p>

            <div
              style={{
                border: '1.5px dashed var(--border)',
                borderRadius: '8px',
                padding: '28px 16px',
                textAlign: 'center',
                background: 'var(--bg-subtle)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <input
                type="file"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setSelectedFile(f);
                  if (f) setUploadWipePath('');
                }}
                style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
              />
              <UploadCloud style={{ width: '32px', height: '32px', color: 'var(--accent)' }} />
              <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-pure)' }}>
                {selectedFile ? selectedFile.name : 'Click to choose file or drag and drop'}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {selectedFile ? `${formatSize(selectedFile.size)} selected` : 'Encrypts directly to database binary storage'}
              </span>
            </div>

            {selectedFile && (
              <div style={{ marginTop: '4px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Local PC Path to Wipe:
                </label>
                <Input
                  type="text"
                  value={uploadWipePath}
                  onChange={(e) => setUploadWipePath(e.target.value)}
                  placeholder={`C:\\Users\\SATWIK\\OneDrive\\Desktop\\${selectedFile.name}`}
                  size="sm"
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
              <Button type="button" variant="outline" size="md" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="md"
                disabled={loading || !selectedFile}
                icon={<Lock style={{ width: '14px', height: '14px' }} />}
              >
                {loading ? 'Encrypting...' : 'Conceal & Wipe from PC'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
