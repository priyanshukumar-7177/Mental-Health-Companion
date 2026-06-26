import React, { useState, useRef, useEffect, useCallback } from 'react';
import './MessageInput.css';

const MOOD_TAGS = [
  { emoji: '😞', label: 'Low',      value: 'low' },
  { emoji: '😐', label: 'Neutral',  value: 'neutral' },
  { emoji: '🙂', label: 'Okay',     value: 'okay' },
  { emoji: '😊', label: 'Good',     value: 'good' },
  { emoji: '😌', label: 'Calm',     value: 'calm' },
];

export default function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState('');
  const [moodOpen, setMoodOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const textareaRef = useRef(null);

  // Auto-resize textarea (max 4 rows)
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = parseInt(getComputedStyle(el).lineHeight) * 4 + 32;
    el.style.height = Math.min(el.scrollHeight, maxHeight) + 'px';
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [text, resizeTextarea]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
    setSelectedMood(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    setMoodOpen(false);
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <div className="input-area">
      {/* Mood popover */}
      {moodOpen && (
        <div className="mood-popover" role="dialog" aria-label="Select your current mood">
          <p className="mood-label">How are you feeling right now?</p>
          <div className="mood-options">
            {MOOD_TAGS.map((mood) => (
              <button
                key={mood.value}
                className={`mood-option ${selectedMood?.value === mood.value ? 'selected' : ''}`}
                onClick={() => handleMoodSelect(mood)}
                aria-label={mood.label}
              >
                <span className="mood-emoji" aria-hidden="true">{mood.emoji}</span>
                <span className="mood-name">{mood.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected mood badge */}
      {selectedMood && (
        <div className="mood-badge">
          <span aria-hidden="true">{selectedMood.emoji}</span>
          Feeling {selectedMood.label.toLowerCase()}
          <button
            className="mood-badge-clear"
            onClick={() => setSelectedMood(null)}
            aria-label="Remove mood tag"
          >×</button>
        </div>
      )}

      {/* Input row */}
      <div className="input-row">
        <button
          className={`btn-mood ${moodOpen ? 'active' : ''} ${selectedMood ? 'has-mood' : ''}`}
          onClick={() => setMoodOpen(!moodOpen)}
          aria-label="Add mood tag"
          aria-expanded={moodOpen}
          type="button"
        >
          {selectedMood ? (
            <span aria-hidden="true">{selectedMood.emoji}</span>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 11c0 0 1 2 3 2s3-2 3-2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              <circle cx="6.5" cy="7.5" r="1" fill="currentColor"/>
              <circle cx="11.5" cy="7.5" r="1" fill="currentColor"/>
            </svg>
          )}
        </button>

        <textarea
          ref={textareaRef}
          className="chat-textarea"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write what's on your mind… (Shift+Enter for new line)"
          rows={1}
          disabled={disabled}
          aria-label="Message input"
          aria-multiline="true"
        />

        <button
          className={`btn-send ${canSend ? 'ready' : ''}`}
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
          type="button"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M15 9L3 3l3.5 6L3 15l12-6z" fill="currentColor"/>
          </svg>
        </button>
      </div>

      <p className="input-hint">
        If you're in crisis, call or text{' '}
        <a href="tel:988" className="hint-link">988</a> — available 24/7.
      </p>
    </div>
  );
}
