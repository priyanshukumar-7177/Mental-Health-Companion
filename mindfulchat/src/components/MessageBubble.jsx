import React from 'react';
import './MessageBubble.css';

function TypingIndicator() {
  return (
    <div className="message message--ai" aria-label="AI is responding">
      <div className="message-avatar">
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 2C10 2 5 8 5 13C5 15.76 7.24 18 10 18C12.76 18 15 15.76 15 13C15 8 10 2 10 2Z"
            fill="rgba(168,184,255,0.9)" />
          <circle cx="10" cy="13" r="2.5" fill="rgba(200,214,184,0.9)" />
        </svg>
      </div>
      <div className="message-card message-card--ai">
        <div className="typing-dots" aria-hidden="true">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <span className="sr-only">Thinking…</span>
      </div>
    </div>
  );
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message }) {
  if (message.isTyping) return <TypingIndicator />;

  const isAi = message.role === 'assistant';
  const isError = message.isError;

  return (
    <div
      className={`message ${isAi ? 'message--ai' : 'message--user'}`}
      style={{ animationDelay: '0.05s' }}
    >
      {isAi && (
        <div className="message-avatar" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
            <path d="M10 2C10 2 5 8 5 13C5 15.76 7.24 18 10 18C12.76 18 15 15.76 15 13C15 8 10 2 10 2Z"
              fill="rgba(168,184,255,0.9)" />
            <circle cx="10" cy="13" r="2.5" fill="rgba(200,214,184,0.9)" />
          </svg>
        </div>
      )}

      <div className={`message-card ${isAi ? 'message-card--ai' : 'message-card--user'} ${isError ? 'message-card--error' : ''}`}>
        {isError && (
          <div className="message-error-flag" aria-label="Connection error">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 4v3M6 8.5v0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </div>
        )}
        <p className="message-text">{message.content}</p>
        <span className="message-time">{formatTime(message.createdAt)}</span>
      </div>

      {!isAi && (
        <div className="message-user-dot" aria-hidden="true" />
      )}
    </div>
  );
}
