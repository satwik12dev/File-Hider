import React from 'react';
import { Search, Sun, Moon, LogOut, Lock } from 'lucide-react';
import { Button } from './ui/Button';
import Logo from './Logo';

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  theme,
  onToggleTheme,
  backendOnline,
  searchQuery,
  onSearchChange
}) {
  return (
    <header className="google-drive-nav">
      {/* Brand Logo & Name */}
      <div className="nav-brand-group">
        <Logo size={30} />
        <span className="brand-title-drive">
          FileHider <span style={{ fontWeight: '400', color: 'var(--text-secondary)' }}>Drive</span>
        </span>
        <span className="brand-subtitle-badge">Vault v2.4</span>
      </div>

      {/* Google Drive Center Search Bar (shown when logged in or as preview) */}
      <div className="google-search-container">
        <Search className="google-search-icon" style={{ width: '18px', height: '18px' }} />
        <input
          type="text"
          value={searchQuery || ''}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search in FileHider Drive..."
          className="google-search-input"
        />
      </div>

      {/* Right Controls: Backend Status, Theme, Account */}
      <div className="google-nav-actions">
        {/* Connection status pill */}
        <div
          className={`status-indicator-pill ${backendOnline ? 'online' : 'offline'}`}
          title={backendOnline ? 'Connected to local Spring Boot REST API' : 'Running in offline demo mode'}
        >
          <span className="status-dot-pulse" />
          <span>{backendOnline ? 'Connected' : 'Offline Demo'}</span>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="google-icon-btn"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun style={{ width: '18px', height: '18px' }} />
          ) : (
            <Moon style={{ width: '18px', height: '18px' }} />
          )}
        </button>

        {/* User Session */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              className="google-user-avatar"
              title={`Signed in as ${user.name || user.email}`}
            >
              {(user.name || user.email || 'U')[0].toUpperCase()}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              icon={<LogOut style={{ width: '13px', height: '13px' }} />}
              title="Sign Out & Lock Vault"
            >
              Lock
            </Button>
          </div>
        ) : (
          <Button
            variant="accent"
            size="md"
            onClick={() => onOpenAuth('login')}
            icon={<Lock style={{ width: '14px', height: '14px' }} />}
          >
            Sign in
          </Button>
        )}
      </div>
    </header>
  );
}
