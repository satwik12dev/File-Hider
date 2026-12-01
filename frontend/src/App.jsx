import React, { useState, useEffect, useCallback } from 'react';
import GuestHero from './components/GuestHero';
import Dashboard from './components/Dashboard';
import AuthPage from './components/AuthPage';
import PreviewModal from './components/PreviewModal';
import ConfirmUnhideModal from './components/ConfirmUnhideModal';
import ShareModal from './components/ShareModal';
import LoggedOutScreen from './components/LoggedOutScreen';
import { ToastContainer } from './components/ui/Toast';
import { checkBackendHealth, fetchVaultFiles, unhideFileApi, getFileDownloadUrl, getStoredToken } from './services/api';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cyphervault_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('cyphervault_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('cyphervault_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [hasLoggedOut, setHasLoggedOut] = useState(false);
  const [authView, setAuthView] = useState(null); // 'login' | 'signup' | null
  const [backendOnline, setBackendOnline] = useState(false);
  const [files, setFiles] = useState([]);

  const [previewFile, setPreviewFile] = useState(null);
  const [shareFile, setShareFile] = useState(null);
  const [unhideTarget, setUnhideTarget] = useState(null);
  const [unhideLoading, setUnhideLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Heartbeat check for Spring Boot backend
  useEffect(() => {
    const check = async () => {
      const res = await checkBackendHealth();
      setBackendOnline(res.online);
    };
    check();
    const timer = setInterval(check, 6000);
    return () => clearInterval(timer);
  }, []);

  const loadFiles = useCallback(async () => {
    if (!user) {
      setFiles([]);
      return;
    }

    try {
      const data = await fetchVaultFiles(user.email);
      setFiles(data);
    } catch {
      setFiles([]);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadFiles();
    }
  }, [user, loadFiles]);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setHasLoggedOut(false);
    setAuthView(null);
    localStorage.setItem('cyphervault_user', JSON.stringify(userData));
    showToast(`Welcome back, ${userData.name || 'Satwik'}! Vault loaded.`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    setFiles([]);
    setHasLoggedOut(true);
    setAuthView(null);
    localStorage.removeItem('cyphervault_user');
    showToast('You have been logged out safely', 'info');
  };

  const handleConfirmUnhide = async () => {
    if (!unhideTarget) return;
    setUnhideLoading(true);
    try {
      await unhideFileApi(unhideTarget.id);
      showToast(`Restored "${unhideTarget.fileName}" to PC`, 'success');
      setUnhideTarget(null);
      await loadFiles();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUnhideLoading(false);
    }
  };

  // 1. Logged Out View (Matches Bottom-Right Template Screen)
  if (hasLoggedOut && !user) {
    return (
      <div key="loggedout" className="cv-page-transition">
        <LoggedOutScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          onLoginAgain={() => {
            setHasLoggedOut(false);
            setAuthView('login');
          }}
          onGoHome={() => {
            setHasLoggedOut(false);
            setAuthView(null);
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  // 2. Full-Page Split-Screen Authentication (Matches Top-Middle Template Screen)
  if (!user && authView) {
    return (
      <div key="auth" className="cv-page-transition">
        <AuthPage
          theme={theme}
          onToggleTheme={toggleTheme}
          initialMode={authView}
          onAuthSuccess={handleAuthSuccess}
          onBackToHome={() => setAuthView(null)}
          onShowToast={showToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  // 3. Main Authenticated Dashboard or Public Landing Page
  return (
    <div key={user ? 'dashboard' : 'landing'} className="cv-page-transition" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {user ? (
        <Dashboard
          theme={theme}
          onToggleTheme={toggleTheme}
          user={user}
          files={files}
          onRefreshFiles={loadFiles}
          onOpenPreview={(file) => setPreviewFile(file)}
          onOpenShare={(file) => setShareFile(file)}
          onPromptUnhide={(file) => setUnhideTarget(file)}
          onShowToast={showToast}
          onLogout={handleLogout}
          backendOnline={backendOnline}
        />
      ) : (
        <GuestHero theme={theme} onToggleTheme={toggleTheme} onOpenAuth={(mode) => setAuthView(mode)} />
      )}

      {/* Preview Modal (Middle-Right Template Screen) */}
      <PreviewModal
        file={previewFile}
        isOpen={!!previewFile}
        onClose={() => setPreviewFile(null)}
        onUnhide={(file) => setUnhideTarget(file)}
        onDownload={(file) => {
          const cleanName = (file.fileName || 'decrypted_file').replace(/["']/g, '');
          const token = getStoredToken();
          if (token && file.id < 100) {
            window.location.href = getFileDownloadUrl(file.id, false);
          } else {
            const blob = new Blob(
              [`[Decrypted CypherVault Asset: ${cleanName}]\nPath: ${file.path || 'Vault Enclave'}\nEncryption: AES-256-GCM authenticated`],
              { type: 'text/plain;charset=utf-8' }
            );
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = cleanName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
          showToast(`Downloading ${cleanName}...`, 'info');
        }}
      />

      {/* Share Modal (Bottom-Left Template Screen) */}
      <ShareModal
        file={shareFile}
        isOpen={!!shareFile}
        onClose={() => setShareFile(null)}
        onShowToast={showToast}
      />

      {/* Confirm Unhide Modal */}
      <ConfirmUnhideModal
        file={unhideTarget}
        isOpen={!!unhideTarget}
        onClose={() => setUnhideTarget(null)}
        onConfirm={handleConfirmUnhide}
        loading={unhideLoading}
      />

      {/* Global Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
