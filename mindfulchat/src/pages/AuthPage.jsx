import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

function BreathingOrb() {
  return (
    <div className="auth-orb" aria-hidden="true">
      <div className="orb-pulse-outer" />
      <div className="orb-pulse-inner" />
      <div className="orb-core">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path
            d="M14 4C14 4 8 10 8 16C8 19.3137 10.6863 22 14 22C17.3137 22 20 19.3137 20 16C20 10 14 4 14 4Z"
            fill="rgba(168,184,255,0.8)"
          />
          <circle cx="14" cy="16" r="3" fill="rgba(200,214,184,0.9)" />
        </svg>
      </div>
    </div>
  );
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', displayName: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form.email, form.password, form.displayName);
      }
      navigate('/chat');
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Ambient background orbs */}
      <div className="auth-ambient" aria-hidden="true">
        <div className="ambient-blob blob-1" />
        <div className="ambient-blob blob-2" />
        <div className="ambient-blob blob-3" />
      </div>

      <div className="auth-container">
        <div className="auth-brand">
          <BreathingOrb />
          <h1 className="auth-logo">
            <span className="logo-serif">Mindful</span>
            <span className="logo-weight">Chat</span>
          </h1>
          <p className="auth-tagline">A space to breathe and be heard</p>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign in
            </button>
            <button
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="displayName" className="form-label">Your name</label>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  className="form-input"
                  placeholder="How should we call you?"
                  value={form.displayName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-input"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {error && (
              <div className="auth-error" role="alert">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="7" stroke="#E08080" strokeWidth="1.5"/>
                  <path d="M8 5v4M8 11v0.5" stroke="#E08080" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <span className="btn-loading">
                  <span className="dot" /><span className="dot" /><span className="dot" />
                </span>
              ) : (
                mode === 'login' ? 'Enter your space' : 'Begin your journey'
              )}
            </button>
          </form>

          <p className="auth-notice">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M6 1a2.5 2.5 0 0 1 0 5 2.5 2.5 0 0 1 0-5zM2 11c0-2.2 1.79-4 4-4s4 1.8 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            Your conversations are private and never shared.
          </p>
        </div>

        <p className="auth-crisis">
          In crisis?{' '}
          <a href="tel:988" className="crisis-link">
            Call or text 988
          </a>
          {' '}— Suicide & Crisis Lifeline, available 24/7.
        </p>
      </div>
    </div>
  );
}
