import React, { useState, useEffect } from 'react';
import { ArrowLeft, Download, Maximize2, X, ZoomIn, ZoomOut, FileText, ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { getFileDownloadUrl, getAuthHeaders } from '../services/api';

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico', 'avif']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac']);
const VIDEO_EXTS = new Set(['mp4', 'webm', 'mov', 'ogv', 'mkv']);
const TEXT_EXTS = new Set([
  'txt', 'json', 'js', 'jsx', 'ts', 'tsx', 'html', 'htm', 'css', 'scss',
  'sql', 'py', 'java', 'c', 'cpp', 'h', 'go', 'rs', 'rb', 'php', 'sh',
  'bat', 'ps1', 'md', 'env', 'yml', 'yaml', 'xml', 'csv', 'log', 'ini', 'conf', 'properties'
]);

function isLikelyPrintableText(bytes) {
  if (!bytes || bytes.length === 0) return false;
  const sample = bytes.slice(0, 2048);
  let nonPrintable = 0;
  for (let i = 0; i < sample.length; i++) {
    const b = sample[i];
    if (b === 0) return false;
    const isAsciiPrintable = (b >= 32 && b <= 126) || b === 9 || b === 10 || b === 13;
    const isUtf8Multibyte = b >= 128;
    if (!isAsciiPrintable && !isUtf8Multibyte) {
      nonPrintable++;
    }
  }
  return nonPrintable / sample.length < 0.05;
}

function formatHexDump(bytes, maxBytes = 4096) {
  const slice = bytes.slice(0, maxBytes);
  const lines = [];
  for (let offset = 0; offset < slice.length; offset += 16) {
    const chunk = slice.slice(offset, offset + 16);
    const addr = offset.toString(16).padStart(8, '0');
    const hexParts = [];
    let ascii = '';
    for (let i = 0; i < 16; i++) {
      if (i < chunk.length) {
        const b = chunk[i];
        hexParts.push(b.toString(16).padStart(2, '0'));
        ascii += b >= 32 && b <= 126 ? String.fromCharCode(b) : '.';
      } else {
        hexParts.push('  ');
        ascii += ' ';
      }
    }
    lines.push(`${addr}  ${hexParts.slice(0, 8).join(' ')}  ${hexParts.slice(8).join(' ')}  |${ascii}|`);
  }
  return lines.join('\n');
}

function formatSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return i === 0 ? `${bytes} B` : `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export default function PreviewModal({
  file,
  isOpen,
  onClose,
  _onUnhide,
  onDownload
}) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const [textContent, setTextContent] = useState(null);
  const [hexDump, setHexDump] = useState(null);
  const [byteLength, setByteLength] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(100);

  const cleanFileName = (file?.fileName || 'Unknown File').replace(/["']/g, '').trim();
  const ext = cleanFileName.includes('.') ? cleanFileName.split('.').pop().toLowerCase() : '';

  const isImage = IMAGE_EXTS.has(ext);
  const isPdf = ext === 'pdf';
  const isAudio = AUDIO_EXTS.has(ext);
  const isVideo = VIDEO_EXTS.has(ext);
  const isKnownText = TEXT_EXTS.has(ext);

  useEffect(() => {
    if (!isOpen || !file) {
      setBlobUrl(null);
      setTextContent(null);
      setHexDump(null);
      setErrorMsg(null);
      return;
    }

    let active = true;
    let createdUrl = null;
    setLoading(true);
    setErrorMsg(null);
    setBlobUrl(null);
    setTextContent(null);
    setHexDump(null);
    setZoomLevel(100);

    fetch(getFileDownloadUrl(file.id, true), { headers: getAuthHeaders() })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Unable to decrypt file from server (HTTP ${res.status})`);
        }
        const contentType = res.headers.get('content-type') || file.contentType || 'application/octet-stream';
        const buffer = await res.arrayBuffer();
        return { buffer, contentType };
      })
      .then(({ buffer, contentType }) => {
        if (!active) return;
        const bytes = new Uint8Array(buffer);
        setByteLength(bytes.length);

        if (isPdf) {
          const pdfBlob = new Blob([bytes], { type: 'application/pdf' });
          createdUrl = URL.createObjectURL(pdfBlob);
          setBlobUrl(createdUrl);
        } else if (isImage || isAudio || isVideo) {
          const mediaBlob = new Blob([bytes], { type: contentType });
          createdUrl = URL.createObjectURL(mediaBlob);
          setBlobUrl(createdUrl);
        } else if (isKnownText || isLikelyPrintableText(bytes)) {
          const decoder = new TextDecoder('utf-8', { fatal: false });
          setTextContent(decoder.decode(bytes.slice(0, 200000)));
        } else {
          setHexDump(formatHexDump(bytes));
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err.message || 'Preview unavailable in offline mode.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [isOpen, file, isPdf, isImage, isAudio, isVideo, isKnownText]);

  if (!isOpen || !file) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0, 0, 0, 0.96)',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          height: '56px',
          background: '#09090b',
          borderBottom: '1px solid #27272a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          color: '#ffffff'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
          >
            <ArrowLeft style={{ width: '18px', height: '18px' }} />
          </button>
          <span style={{ fontSize: '15px', fontWeight: '600' }}>
            {cleanFileName}
          </span>
          <span style={{ fontSize: '11.5px', color: '#a1a1aa', background: '#18181b', border: '1px solid #27272a', padding: '2px 8px', borderRadius: '4px' }}>
            {ext ? ext.toUpperCase() : 'FILE'} • {formatSize(file.size || byteLength)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            type="button"
            onClick={() => onDownload?.(file)}
            title="Download Decrypted"
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
          >
            <Download style={{ width: '17px', height: '17px' }} />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
              else document.exitFullscreen?.();
            }}
            title="Fullscreen"
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
          >
            <Maximize2 style={{ width: '17px', height: '17px' }} />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close"
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
          >
            <X style={{ width: '18px', height: '18px' }} />
          </button>
        </div>
      </div>

      {/* Main Preview Content Canvas */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          overflow: 'auto',
          background: '#000000'
        }}
      >
        {loading ? (
          <div style={{ color: '#ffffff', fontSize: '14px' }}>Decrypting file for preview...</div>
        ) : errorMsg ? (
          <div style={{ background: '#0c0c0e', border: '1px solid #27272a', padding: '32px', borderRadius: '14px', textAlign: 'center', maxWidth: '460px', width: '100%' }}>
            <Logo size={48} variant="white" />
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#ffffff', margin: '14px 0 6px' }}>{cleanFileName}</h3>
            <p style={{ fontSize: '13px', color: '#a1a1aa', marginBottom: '16px' }}>
              {errorMsg}
            </p>
            <div style={{ fontSize: '12px', color: '#a1a1aa', background: '#000000', border: '1px solid #27272a', padding: '10px 14px', borderRadius: '8px', marginBottom: '18px', textAlign: 'left' }}>
              <div><strong style={{ color: '#ffffff' }}>Path:</strong> {file.path || 'Encrypted Vault'}</div>
              <div><strong style={{ color: '#ffffff' }}>Size:</strong> {formatSize(file.size)}</div>
            </div>
            <button
              type="button"
              onClick={() => onDownload?.(file)}
              className="cv-btn cv-btn-navy cv-btn-md"
              style={{ width: '100%' }}
            >
              <Download style={{ width: '15px', height: '15px' }} />
              <span>Download File</span>
            </button>
          </div>
        ) : isPdf && blobUrl ? (
          <iframe
            src={blobUrl}
            title={cleanFileName}
            style={{
              width: '100%',
              maxWidth: '960px',
              height: '100%',
              minHeight: '560px',
              border: '1px solid #27272a',
              borderRadius: '8px',
              background: '#ffffff'
            }}
          />
        ) : isImage && blobUrl ? (
          <div style={{ maxWidth: '90%', maxHeight: '90%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src={blobUrl}
              alt={cleanFileName}
              style={{
                maxWidth: '100%',
                maxHeight: '78vh',
                borderRadius: '8px',
                border: '1px solid #27272a',
                transform: `scale(${zoomLevel / 100})`,
                transition: 'transform 0.15s ease'
              }}
            />
          </div>
        ) : isAudio && blobUrl ? (
          <div style={{ background: '#0c0c0e', border: '1px solid #27272a', padding: '36px', borderRadius: '14px', textAlign: 'center', minWidth: '380px' }}>
            <Logo size={44} variant="white" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff', margin: '14px 0 6px' }}>{cleanFileName}</h3>
            <p style={{ fontSize: '12px', color: '#a1a1aa', marginBottom: '20px' }}>Decrypted Audio Stream</p>
            <audio controls src={blobUrl} style={{ width: '100%' }} />
          </div>
        ) : isVideo && blobUrl ? (
          <video controls src={blobUrl} style={{ maxWidth: '90%', maxHeight: '78vh', borderRadius: '8px', border: '1px solid #27272a' }} />
        ) : textContent !== null ? (
          <div
            style={{
              width: '100%',
              maxWidth: '900px',
              height: '100%',
              maxHeight: '78vh',
              background: '#09090b',
              border: '1px solid #27272a',
              borderRadius: '10px',
              padding: '24px',
              overflow: 'auto',
              fontFamily: 'JetBrains Mono, Consolas, monospace',
              fontSize: `${Math.round(13 * (zoomLevel / 100))}px`,
              lineHeight: '1.6',
              color: '#ffffff'
            }}
          >
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              {textContent || '(Empty file)'}
            </pre>
          </div>
        ) : (
          /* Universal Binary / Office / Archive Inspector */
          <div
            style={{
              width: '100%',
              maxWidth: '860px',
              background: '#0c0c0e',
              border: '1px solid #27272a',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              maxHeight: '80vh'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #27272a', paddingBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#ffffff', color: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText style={{ width: '20px', height: '20px' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#ffffff' }}>{cleanFileName}</h3>
                  <div style={{ fontSize: '12px', color: '#a1a1aa', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck style={{ width: '13px', height: '13px', color: '#10b981' }} />
                    <span>Decrypted {formatSize(byteLength || file.size)} • {file.path || 'Vault Storage'}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDownload?.(file)}
                className="cv-btn cv-btn-navy cv-btn-sm"
              >
                <Download style={{ width: '14px', height: '14px' }} />
                <span>Download Full File</span>
              </button>
            </div>

            <div style={{ fontSize: '12px', fontWeight: '600', color: '#a1a1aa' }}>
              Decrypted Binary Inspector (First {Math.min(byteLength, 4096)} bytes)
            </div>

            <div
              style={{
                flex: 1,
                overflow: 'auto',
                background: '#000000',
                border: '1px solid #27272a',
                borderRadius: '8px',
                padding: '14px',
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                fontSize: `${Math.round(12 * (zoomLevel / 100))}px`,
                color: '#ffffff'
              }}
            >
              <pre style={{ margin: 0 }}>{hexDump || 'No binary bytes available.'}</pre>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Zoom Controls Bar */}
      <div
        style={{
          height: '46px',
          background: '#09090b',
          borderTop: '1px solid #27272a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '18px',
          color: '#ffffff',
          fontSize: '12.5px'
        }}
      >
        <button
          type="button"
          onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
          title="Zoom Out"
          style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
        >
          <ZoomOut style={{ width: '16px', height: '16px' }} />
        </button>

        <span>{zoomLevel}%</span>

        <button
          type="button"
          onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))}
          title="Zoom In"
          style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
        >
          <ZoomIn style={{ width: '16px', height: '16px' }} />
        </button>
      </div>
    </div>
  );
}
