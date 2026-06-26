import React, { useEffect, useRef, useState, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import './ChatPage.css';

const WELCOME_MESSAGES = [
  "Welcome back. Whatever brought you here today, you don't have to carry it alone.",
  "This is a space without judgment. Take a breath — I'm listening.",
  "You reached out, and that takes courage. I'm here whenever you're ready.",
];

function EmptyState({ userName }) {
  const welcome = WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)];

  return (
    <div className="chat-empty">
      <div className="empty-orb" aria-hidden="true">
        <div className="empty-ring-outer" />
        <div className="empty-ring-inner" />
        <div className="empty-core">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M16 4C16 4 9 11 9 18C9 21.87 12.13 25 16 25C19.87 25 23 21.87 23 18C23 11 16 4 16 4Z"
              fill="rgba(168,184,255,0.85)" />
            <circle cx="16" cy="18" r="3.5" fill="rgba(200,214,184,0.9)" />
          </svg>
        </div>
      </div>

      <div className="empty-text">
        <h2 className="empty-greeting">
          {userName ? `Hi, ${userName.split(' ')[0]}` : 'Hello'}
        </h2>
        <p className="empty-message">{welcome}</p>
      </div>

      <div className="empty-prompts" aria-label="Conversation starters">
        <p className="prompts-label">You could start with</p>
        <div className="prompts-list">
          {[
            "I've been feeling overwhelmed lately…",
            "I just need someone to talk to right now.",
            "I'm struggling to sleep and it's affecting everything.",
            "I feel like no one really understands me.",
          ].map((prompt, i) => (
            <div key={i} className="prompt-chip">
              {prompt}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const { user } = useAuth();
  const { activeSession, messages, loading, sending, sendMessage } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Auto-scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(async (message) => {
    await sendMessage(message, activeSession?.id);
  }, [sendMessage, activeSession]);

  return (
    <div className="chat-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="chat-main" aria-label="Chat window">
        {/* Chat header */}
        <header className="chat-header">
          <div className="header-left">
            {/* Mobile hamburger */}
            <button
              className="btn-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>

            <div className="header-companion">
              <div className="companion-presence" aria-hidden="true">
                <div className="presence-ring" />
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
                  <path d="M10 2C10 2 5 8 5 13C5 15.76 7.24 18 10 18C12.76 18 15 15.76 15 13C15 8 10 2 10 2Z"
                    fill="rgba(168,184,255,0.9)" />
                  <circle cx="10" cy="13" r="2.5" fill="rgba(200,214,184,0.9)" />
                </svg>
              </div>
              <div className="companion-info">
                <span className="companion-name">Sage</span>
                <span className="companion-status">
                  {sending ? 'Thinking…' : 'Here to listen'}
                </span>
              </div>
            </div>
          </div>

          <div className="header-right">
            {activeSession && (
              <span className="session-tag">
                {activeSession.title || 'Current session'}
              </span>
            )}
            <a href="tel:988" className="btn-emergency" aria-label="Emergency: call 988">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2.5 1.5h2.2l.9 2.6L4.1 5.5C4.9 7.3 6.7 9.1 8.5 9.9l1.4-1.5 2.6.9v2.2C12.5 12.2 9.5 13 7 11 4 8.5 1 5.5 1.5 2.5L2.5 1.5z"
                  stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
              </svg>
              <span>988</span>
            </a>
          </div>
        </header>

        {/* Messages area */}
        <div
          className="chat-messages"
          ref={messagesContainerRef}
          aria-live="polite"
          aria-label="Conversation"
        >
          {loading ? (
            <div className="messages-loading">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`msg-skeleton ${i % 2 === 0 ? 'skeleton-ai' : 'skeleton-user'}`}
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <EmptyState userName={user?.displayName} />
          ) : (
            <div className="messages-list">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <MessageInput onSend={handleSend} disabled={loading || sending} />
      </main>
    </div>
  );
}
