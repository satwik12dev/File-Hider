import React, { useState, useMemo } from 'react';
import {
  LogOut, Upload, Plus, Search, FileText,
  CloudUpload, Clipboard, Lock, Eye, Download, Undo2,
  HardDrive, Database, RefreshCw, ArrowLeft, ShieldCheck,
  CheckCircle2, FolderOpen
} from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { hideByPathApi, hideUploadApi, getFileDownloadUrl } from '../services/api';

const STORAGE_QUOTA_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB per account (demo quota)

export default function Dashboard({
  user,
  files = [],
  onRefreshFiles,
  onOpenPreview,
  onPromptUnhide,
  onShowToast,
  onLogout,
  backendOnline,
  theme = 'dark',
  onToggleTheme
}) {
  const [activeTab, setActiveTab] = useState('files'); // 'files' | 'upload'
  const [searchQuery, setSearchQuery] = useState('');
  const [localPath, setLocalPath] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadWipePath, setUploadWipePath] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);

  const logoVariant = theme === 'dark' ? 'white' : 'dark';
  const displayName = user?.name || user?.email?.split('@')[0] || 'User';
  const avatarInitial = displayName.charAt(0).toUpperCase();

  // Real storage & file metrics
  const totalFiles = files.length;

  const usedBytes = useMemo(() => {
    return files.reduce((acc, f) => acc + (Number(f.size) || 0), 0);
  }, [files]);

  const availableBytes = Math.max(0, STORAGE_QUOTA_BYTES - usedBytes);
  const usedPercent = Math.min(100, (usedBytes / STORAGE_QUOTA_BYTES) * 100);

  const formatSize = (bytes) => {
    if (!bytes || bytes <= 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
    const val = bytes / Math.pow(k, i);
    if (i === 0) return `${bytes} B`;
    if (i === 3) return `${val.toFixed(2)} GB`;
    return `${val.toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (dateVal) => {
    if (!dateVal) return 'Just now';
    try {
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return String(dateVal);
      return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const getFileExtension = (filename) => {
    if (!filename || !filename.includes('.')) return 'FILE';
    return filename.split('.').pop().toUpperCase().slice(0, 6);
  };

  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return files;
    const q = searchQuery.toLowerCase();
    return files.filter(
      (f) =>
        f.fileName?.toLowerCase().includes(q) ||
        f.path?.toLowerCase().includes(q)
    );
  }, [files, searchQuery]);

  const handleSelectFile = (f) => {
    if (!f) return;
    setSelectedFile(f);
    setUploadWipePath('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer?.files?.[0];
    if (f) handleSelectFile(f);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && text.trim()) {
        setLocalPath(text.trim().replace(/^["']|["']$/g, ''));
        onShowToast?.('Path pasted from clipboard', 'info');
      }
    } catch {
      onShowToast?.('Press Ctrl+V to paste path', 'info');
    }
  };

  const handleHideByPath = async (e) => {
    e?.preventDefault();
    const clean = localPath.trim();
    if (!clean) {
      onShowToast?.('Please enter a valid local file path', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await hideByPathApi(clean, user?.email);
      setLocalPath('');
      await onRefreshFiles();
      onShowToast?.(res?.message || 'File encrypted and wiped from local drive', 'success');
      setActiveTab('files');
    } catch (err) {
      onShowToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleHideUpload = async (e) => {
    e?.preventDefault();
    if (!selectedFile) return;
    setLoading(true);
    try {
      const res = await hideUploadApi(selectedFile, user?.email, uploadWipePath.trim());
      setSelectedFile(null);
      setUploadWipePath('');
      await onRefreshFiles();
      onShowToast?.(res?.message || `File "${selectedFile.name}" encrypted and hidden`, 'success');
      setActiveTab('files');
    } catch (err) {
      onShowToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFile = (file) => {
    if (backendOnline && file.id < 1000) {
      window.location.href = getFileDownloadUrl(file.id, false);
    } else {
      const blob = new Blob(
        [`[CypherVault Decrypted File: ${file.fileName}]\nPath: ${file.path || 'Vault'}\nSize: ${formatSize(file.size)}`],
        { type: 'text/plain;charset=utf-8' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.fileName || 'decrypted_file';
      a.click();
      URL.revokeObjectURL(url);
    }
    onShowToast?.(`Downloading "${file.fileName}"...`, 'info');
  };

  return (
    <div
      style={{
        height: '100vh',
        width: '100%',
        overflow: 'hidden',
        background: 'var(--bg-app)',
        display: 'flex',
        flexDirection: 'column',
        color: 'var(--text-pure)'
      }}
    >
      {/* Sleek Full-Width Navbar */}
      <header
        style={{
          height: '64px',
          flexShrink: 0,
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border)',
          padding: '0 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
          color: 'var(--text-pure)'
        }}
      >
        {/* Left: Brand + Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flex: 1, minWidth: 0 }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', flexShrink: 0 }}
            onClick={() => setActiveTab('files')}
          >
            <Logo size={30} variant={logoVariant} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18.5px', fontWeight: '800', letterSpacing: '-0.02em', color: 'var(--text-pure)' }}>
                CypherVault
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: '700',
                  padding: '2px 7px',
                  borderRadius: '6px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-pure)',
                  letterSpacing: '0.03em'
                }}
              >
                AES-256
              </span>
            </div>
          </div>

          <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
            <Search
              style={{
                width: '15px',
                height: '15px',
                position: 'absolute',
                left: '13px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />
            <input
              type="text"
              placeholder="Search hidden files by name or path..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '8px 14px 8px 38px',
                fontSize: '13px',
                color: 'var(--text-pure)',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Right: Theme Toggle, Status, User, Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 11px',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: '600',
              background: backendOnline ? 'rgba(16, 185, 129, 0.12)' : 'rgba(234, 179, 8, 0.12)',
              color: backendOnline ? '#10b981' : '#d97706',
              border: `1px solid ${backendOnline ? 'rgba(16, 185, 129, 0.28)' : 'rgba(217, 119, 6, 0.28)'}`
            }}
          >
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }} />
            <span>{backendOnline ? 'Vault Online' : 'Offline Mode'}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 12px 4px 5px',
              borderRadius: '999px',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              fontSize: '13px',
              fontWeight: '600',
              color: 'var(--text-pure)'
            }}
          >
            <span className="cv-avatar-dot" style={{ background: 'var(--cta-bg)', color: 'var(--cta-text)', width: '26px', height: '26px', fontSize: '12px', fontWeight: '800' }}>
              {avatarInitial}
            </span>
            <span>{displayName}</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="cv-btn cv-btn-outline cv-btn-sm"
            style={{ padding: '7px 14px', borderRadius: '9px', fontSize: '13px' }}
          >
            <LogOut style={{ width: '14px', height: '14px' }} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Full-Screen Workspace (Zero Over-Scroll) */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          padding: '22px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          overflow: 'hidden'
        }}
      >
        {activeTab === 'files' && (
          <div key="tab-files" className="cv-page-transition" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '18px', overflow: 'hidden' }}>
            {/* Welcome & Primary CTA Strip */}
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h1 style={{ fontSize: '23px', fontWeight: '800', color: 'var(--text-pure)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                  Welcome back, {displayName.split(' ')[0]}
                </h1>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>
                  Manage, preview, and restore your encrypted files from one clean vault.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="cv-btn cv-btn-outline cv-btn-md"
                  onClick={onRefreshFiles}
                  style={{ borderRadius: '10px' }}
                >
                  <RefreshCw style={{ width: '15px', height: '15px' }} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  className="cv-btn cv-btn-navy cv-btn-md"
                  onClick={() => setActiveTab('upload')}
                  style={{ borderRadius: '10px' }}
                >
                  <Plus style={{ width: '16px', height: '16px' }} />
                  <span>Hide New File</span>
                </button>
              </div>
            </div>

            {/* 3 Monochrome Metric Cards */}
            <div
              style={{
                flexShrink: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '18px'
              }}
            >
              {/* Card 1: Hidden Files */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: 'var(--cta-bg)',
                      color: 'var(--cta-text)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <FileText style={{ width: '21px', height: '21px' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>Hidden Files</div>
                    <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-pure)', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
                      {totalFiles}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-pure)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '999px' }}>
                  Encrypted
                </span>
              </div>

              {/* Card 2: Memory Used */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-pure)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Database style={{ width: '21px', height: '21px' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>Memory Used</div>
                    <div style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-pure)', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
                      {formatSize(usedBytes)}
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-secondary)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '999px' }}>
                  {usedPercent.toFixed(1)}% used
                </span>
              </div>

              {/* Card 3: Storage Available (2 GB Quota) */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-hover)',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: '10px',
                  color: 'var(--text-pure)',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'var(--cta-bg)',
                        color: 'var(--cta-text)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <HardDrive style={{ width: '19px', height: '19px' }} />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)' }}>Storage Available</div>
                      <div style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-pure)', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
                        {formatSize(availableBytes)}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-pure)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '3px 9px', borderRadius: '999px' }}>
                    2 GB Quota
                  </span>
                </div>

                <div style={{ width: '100%', height: '6px', background: 'var(--border)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.max(usedPercent, usedBytes > 0 ? 3 : 0)}%`,
                      height: '100%',
                      background: 'var(--cta-bg)',
                      borderRadius: '999px',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Hidden Files Table Card */}
            <div
              className="cv-card-panel"
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                borderRadius: '14px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)'
              }}
            >
              <div className="cv-card-header" style={{ flexShrink: 0, padding: '14px 22px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-pure)' }}>
                    Hidden Files
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      padding: '2px 9px',
                      borderRadius: '999px',
                      background: 'var(--cta-bg)',
                      color: 'var(--cta-text)'
                    }}
                  >
                    {filteredFiles.length}
                  </span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '500', color: 'var(--text-secondary)' }}>
                  Click any file row to view it
                </span>
              </div>

              {filteredFiles.length === 0 ? (
                <div
                  className="cv-dot-surface"
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '28px',
                    textAlign: 'center',
                    gap: '16px'
                  }}
                >
                  <div
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '20px',
                      background: 'var(--cta-bg)',
                      color: 'var(--cta-text)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-card)'
                    }}
                  >
                    <Lock style={{ width: '32px', height: '32px' }} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-pure)' }}>
                      {searchQuery ? 'No matching hidden files' : 'Your Vault is Empty'}
                    </h3>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', maxWidth: '420px', marginTop: '4px', lineHeight: '1.5' }}>
                      {searchQuery
                        ? `No hidden files matched "${searchQuery}". Try clearing your search.`
                        : 'Hide any document, image, video, or archive here. It will be AES-256 encrypted and safely removed from your PC.'}
                    </p>
                  </div>
                  {!searchQuery && (
                    <button
                      type="button"
                      className="cv-btn cv-btn-navy cv-btn-md"
                      onClick={() => setActiveTab('upload')}
                      style={{ marginTop: '4px', borderRadius: '10px', padding: '10px 22px' }}
                    >
                      <Upload style={{ width: '16px', height: '16px' }} />
                      <span>Hide Your First File</span>
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                  <table className="cv-table">
                    <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--bg-subtle)' }}>
                      <tr>
                        <th style={{ padding: '12px 22px', background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>File Name</th>
                        <th style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>Type</th>
                        <th style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>Size</th>
                        <th style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>Hidden On</th>
                        <th style={{ textAlign: 'right', paddingRight: '22px', background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFiles.map((file) => {
                        const ext = getFileExtension(file.fileName);
                        return (
                          <tr key={file.id}>
                            <td onClick={() => onOpenPreview(file)} style={{ cursor: 'pointer', padding: '13px 22px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', color: 'var(--text-pure)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <FileText style={{ width: '17px', height: '17px' }} />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ fontWeight: '600', color: 'var(--text-pure)', fontSize: '13.5px' }}>{file.fileName}</div>
                                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', maxWidth: '380px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file.path}>
                                    {file.path || 'Encrypted Vault'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span style={{ fontSize: '11.5px', fontWeight: '700', color: 'var(--text-pure)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '3px 8px', borderRadius: '6px' }}>
                                {ext}
                              </span>
                            </td>
                            <td style={{ color: 'var(--text-pure)', fontWeight: '500', fontVariantNumeric: 'tabular-nums' }}>{formatSize(file.size)}</td>
                            <td style={{ color: 'var(--text-secondary)' }}>{formatDate(file.createdAt)}</td>
                            <td style={{ textAlign: 'right', paddingRight: '22px' }}>
                              <div style={{ display: 'inline-flex', gap: '8px' }}>
                                <button
                                  type="button"
                                  className="cv-btn cv-btn-outline cv-btn-sm"
                                  onClick={() => onOpenPreview(file)}
                                  title="View file"
                                >
                                  <Eye style={{ width: '13px', height: '13px' }} />
                                  <span>View</span>
                                </button>
                                <button
                                  type="button"
                                  className="cv-btn cv-btn-outline cv-btn-sm"
                                  onClick={() => handleDownloadFile(file)}
                                  title="Download decrypted"
                                >
                                  <Download style={{ width: '13px', height: '13px' }} />
                                </button>
                                <button
                                  type="button"
                                  className="cv-btn cv-btn-navy cv-btn-sm"
                                  onClick={() => onPromptUnhide(file)}
                                  title="Restore to PC"
                                >
                                  <Undo2 style={{ width: '13px', height: '13px' }} />
                                  <span>Restore</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <div key="tab-upload" className="cv-page-transition" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: '18px', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h1 style={{ fontSize: '23px', fontWeight: '800', color: 'var(--text-pure)' }}>
                  Hide & Encrypt File
                </h1>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Choose a file to encrypt into your vault or wipe directly by local path.
                </p>
              </div>
              <button
                type="button"
                className="cv-btn cv-btn-outline cv-btn-md"
                onClick={() => setActiveTab('files')}
                style={{ borderRadius: '10px' }}
              >
                <ArrowLeft style={{ width: '15px', height: '15px' }} />
                <span>Back to Hidden Files</span>
              </button>
            </div>

            {/* Balanced 2-Column Workspace */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'grid',
                gridTemplateColumns: '1.35fr 0.85fr',
                gap: '20px',
                overflow: 'hidden'
              }}
            >
              {/* Left Column: Drag & Drop Upload + Wipe */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                style={{
                  background: isDragging ? 'var(--bg-subtle)' : 'var(--bg-surface)',
                  border: isDragging ? '2px dashed var(--text-pure)' : '2px dashed var(--border)',
                  borderRadius: '16px',
                  padding: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '14px',
                  textAlign: 'center',
                  transition: 'all 0.2s ease',
                  overflowY: 'auto'
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: 'var(--cta-bg)',
                    color: 'var(--cta-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <CloudUpload style={{ width: '32px', height: '32px' }} />
                </div>

                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--text-pure)' }}>
                    Drag & drop any file here
                  </h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Supports PDF, images, videos, docs, code, and binary archives (Max 100 MB)
                  </p>
                </div>

                <label>
                  <input
                    type="file"
                    onChange={(e) => handleSelectFile(e.target.files?.[0])}
                    style={{ display: 'none' }}
                  />
                  <span className="cv-btn cv-btn-navy cv-btn-md" style={{ cursor: 'pointer', borderRadius: '10px', padding: '10px 22px' }}>
                    <FolderOpen style={{ width: '16px', height: '16px' }} />
                    <span>Browse PC Files</span>
                  </span>
                </label>

                {selectedFile && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '16px 18px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      width: '100%',
                      maxWidth: '500px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText style={{ width: '18px', height: '18px', color: 'var(--text-pure)' }} />
                        <span style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-pure)' }}>
                          {selectedFile.name}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          ({formatSize(selectedFile.size)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setSelectedFile(null); setUploadWipePath(''); }}
                        style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px' }}
                      >
                        Remove
                      </button>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                        <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-pure)' }}>
                          PC Path to Wipe After Encrypting:
                        </label>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const text = await navigator.clipboard.readText();
                              if (text && text.trim()) setUploadWipePath(text.trim().replace(/^["']|["']$/g, ''));
                            } catch {
                              onShowToast?.('Paste path from clipboard', 'info');
                            }
                          }}
                          style={{ background: 'none', border: 'none', color: 'var(--text-pure)', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Paste Path
                        </button>
                      </div>
                      <input
                        type="text"
                        value={uploadWipePath}
                        onChange={(e) => setUploadWipePath(e.target.value)}
                        placeholder={`Auto-detected across PC, or paste exact path (e.g. C:\\Users\\...\\${selectedFile.name})`}
                        className="cv-input"
                        style={{ fontSize: '12.5px', padding: '8px 12px' }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleHideUpload}
                      disabled={loading}
                      className="cv-btn cv-btn-navy cv-btn-md"
                      style={{ width: '100%', borderRadius: '9px' }}
                    >
                      <Lock style={{ width: '15px', height: '15px' }} />
                      <span>{loading ? 'Encrypting & Wiping...' : 'Encrypt & Wipe from PC'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Direct Path Wipe + Security Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minHeight: 0 }}>
                <form
                  onSubmit={handleHideByPath}
                  className="cv-card-panel"
                  style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--cta-bg)', color: 'var(--cta-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Lock style={{ width: '18px', height: '18px' }} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '15.5px', fontWeight: '700', color: 'var(--text-pure)' }}>
                        Direct Local Path Wipe
                      </h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Hide & shred a file directly from its PC path
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={localPath}
                      onChange={(e) => setLocalPath(e.target.value)}
                      placeholder="C:\Users\SATWIK\OneDrive\Desktop\secret.pdf"
                      className="cv-input"
                      required
                    />
                    <button
                      type="button"
                      className="cv-btn cv-btn-outline"
                      onClick={handlePasteClipboard}
                    >
                      <Clipboard style={{ width: '14px', height: '14px' }} />
                      <span>Paste</span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="cv-btn cv-btn-navy cv-btn-md"
                    style={{ width: '100%', borderRadius: '9px' }}
                  >
                    <Lock style={{ width: '15px', height: '15px' }} />
                    <span>{loading ? 'Wiping...' : 'Conceal & Wipe Path'}</span>
                  </button>
                </form>

                {/* Security Guarantee Card */}
                <div
                  style={{
                    flex: 1,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-pure)',
                    borderRadius: '16px',
                    padding: '22px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '700', color: 'var(--text-pure)' }}>
                    <ShieldCheck style={{ width: '18px', height: '18px', color: 'var(--text-pure)' }} />
                    <span>How CypherVault Protects Your Files</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 style={{ width: '15px', height: '15px', color: 'var(--text-pure)', flexShrink: 0 }} />
                      <span>AES-256-GCM encryption before vault storage</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 style={{ width: '15px', height: '15px', color: 'var(--text-pure)', flexShrink: 0 }} />
                      <span>Original PC file overwritten & wiped from disk</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 style={{ width: '15px', height: '15px', color: 'var(--text-pure)', flexShrink: 0 }} />
                      <span>View any file format & restore to PC anytime</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
