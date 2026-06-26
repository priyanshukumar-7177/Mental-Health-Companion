import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);

  const fetchSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const res = await api.get('/chat/sessions');
      const rawSessions = res.data.data.sessions || [];
      setSessions(rawSessions.map((s) => ({ ...s, id: s.id || s._id })));
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  const fetchMessages = useCallback(async (sessionId) => {
    setLoading(true);
    try {
      const res = await api.get(`/chat/sessions/${sessionId}/messages`);
      const { messages: msgs, session } = res.data.data;
      setMessages(msgs || []);
      setActiveSession(session);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (message, sessionId) => {
    if (!message.trim()) return;
    setSending(true);

    // Optimistic UI: add user message immediately
    const tempId = `temp-${Date.now()}`;
    const userMsg = {
      id: tempId,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Add typing indicator
    const typingMsg = { id: 'typing', role: 'assistant', isTyping: true };
    setMessages((prev) => [...prev, typingMsg]);

    try {
      const res = await api.post('/chat', { message, sessionId });
      const { message: aiMsg, session } = res.data.data;

      // Replace typing indicator with real response
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== 'typing')
          .concat({
            id: aiMsg.id || `ai-${Date.now()}`,
            role: 'assistant',
            content: aiMsg.content,
            createdAt: aiMsg.createdAt || new Date().toISOString(),
            sentimentFlag: aiMsg.sentimentFlag,
          })
      );

      if (!sessionId || sessionId !== session?.id) {
        setActiveSession(session);
        // Refresh session list to include new session
        fetchSessions();
      }

      return session;
    } catch (err) {
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== 'typing')
          .concat({
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: "I'm having a moment of difficulty connecting. Please try again — I'm here.",
            isError: true,
            createdAt: new Date().toISOString(),
          })
      );
    } finally {
      setSending(false);
    }
  }, [fetchSessions]);

  const startNewSession = useCallback(() => {
    setActiveSession(null);
    setMessages([]);
  }, []);

  const selectSession = useCallback(async (session) => {
    setActiveSession(session);
    await fetchMessages(session.id || session._id);
  }, [fetchMessages]);

  return (
    <ChatContext.Provider value={{
      sessions, setSessions,
      activeSession, setActiveSession,
      messages, setMessages,
      loading, sending,
      sessionsLoading,
      fetchSessions,
      fetchMessages,
      sendMessage,
      startNewSession,
      selectSession,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within ChatProvider');
  return context;
}
