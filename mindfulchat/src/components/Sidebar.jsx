import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import './Sidebar.css';

function BreathingAvatar({ size = 40 }) {
  return (
    <div className="sidebar-avatar" style={{ width: size, height: size }} aria-hidden="true">
      <div className="avatar-ring-outer" />
      <div className="avatar-ring-inner" />
      <div className="avatar-core">
        <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 20 20" fill="none">
          <path
            d="M10 2C10 2 5 8 5 13C5 15.76 7.24 18 10 18C12.76 18 15 15.76 15 13C15 8 10 2 10 2Z"
            fill="rgba(168,184,255,0.9)"
          />
          <circle cx="10" cy="13" r="2.5" fill="rgba(200,214,184,0.9)" />
        </svg>
      </div>
    </div>
  );
}

function SessionItem({ session, isActive, onClick }) {
  const date = new Date(session.updatedAt || session.createdAt);
  const timeLabel = formatRelativeTime(date);

  return (
    <button
      className={`session-item ${isActive ? 'active' : ''}`}
      onClick={() => onClick(session)}
      aria-current={isActive ? 'true' : undefined}
    >
      <div className="session-dot" aria-hidden="true" />
      <div className="session-content">
        <span className="session-title">
          {session.title || session.summary || 'New conversation'}
        </span>
        <span className="session-time">{timeLabel}</span>
      </div>
    </button>
  );
}

function formatRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1)   return 'just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7)   return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const { sessions, activeSession, sessionsLoading, fetchSessions, startNewSession, selectSession } = useChat();

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleNewSession = () => {
    startNewSession();
    onClose?.();
  };

  const handleSelectSession = (session) => {
    selectSession(session);
    onClose?.();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Navigation">
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <BreathingAvatar size={36} />
            <div className="brand-text">
              <span className="brand-name">
                <span className="brand-serif">Mindful</span>
                <span className="brand-sans">Chat</span>
              </span>
              <span className="brand-status">
                <span className="status-dot" aria-hidden="true" />
                Always here
              </span>
            </div>
          </div>

          {/* Close on mobile */}
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* New session button */}
        <div className="sidebar-new">
          <button className="btn-new-session" onClick={handleNewSession}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Start new conversation
          </button>
        </div>

        {/* Sessions list */}
        <nav className="sidebar-sessions" aria-label="Past conversations">
          {sessionsLoading ? (
            <div className="sessions-loading">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="session-skeleton" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="sessions-empty">
              <p>Your conversations will appear here.</p>
              <p>Start one whenever you're ready.</p>
            </div>
          ) : (
            <div className="sessions-list">
              {sessions.map((session) => (
                <SessionItem
                  key={session.id || session._id}
                  session={session}
                  isActive={(activeSession?.id || activeSession?._id) === (session.id || session._id)}
                  onClick={handleSelectSession}
                />
              ))}
            </div>
          )}
        </nav>

        {/* Bottom widgets */}
        <div className="sidebar-bottom">
          <a href="tel:988" className="widget-crisis" aria-label="Crisis support - call 988">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 2h2.5l1 3-1.5 1C5.5 8.5 7.5 10.5 10 11l1-1.5 3 1v2.5C14 13.5 12 14 8 11 5 8 2 5 2 2.5L3 2z"
                stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" fill="none"/>
            </svg>
            <div>
              <span className="widget-label">Crisis support</span>
              <span className="widget-sub">988 — 24/7 lifeline</span>
            </div>
          </a>

          {/* User info */}
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.displayName?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="user-info">
              <span className="user-name">{user?.displayName || 'You'}</span>
              <span className="user-email">{user?.email}</span>
            </div>
            <button
              className="btn-logout"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 14H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h3M10 11l3-3-3-3M13 8H6"
                  stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
