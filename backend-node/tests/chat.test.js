/**
 * Chat endpoint tests.
 */

require('./setup');
const request = require('supertest');
const app = require('../src/server');

// Mock the FastAPI API client
jest.mock('../src/utils/apiClient', () => ({
  post: jest.fn().mockResolvedValue({
    data: {
      response: 'I hear you, and your feelings are completely valid. It sounds like you are going through a stressful time.',
      sentiment_flag: 'SAFE',
      session_id: 'test-session',
      summary: null,
    },
  }),
}));

const apiClient = require('../src/utils/apiClient');

describe('Chat Endpoints', () => {
  let accessToken;

  beforeEach(async () => {
    // Register and get token
    const res = await request(app).post('/api/auth/register').send({
      email: 'chatuser@student.edu',
      password: 'SecurePass123',
      displayName: 'Chat User',
    });
    accessToken = res.body.data.accessToken;

    // Reset mock
    apiClient.post.mockClear();
    apiClient.post.mockResolvedValue({
      data: {
        response: 'I hear you, and your feelings are completely valid.',
        sentiment_flag: 'SAFE',
        session_id: 'test-session',
        summary: null,
      },
    });
  });

  describe('POST /api/chat', () => {
    it('should create a session and return AI response', async () => {
      const res = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'I feel stressed about my exams' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.message.role).toBe('assistant');
      expect(res.body.data.message.content).toBeDefined();
      expect(res.body.data.session.id).toBeDefined();
      expect(res.body.data.session.title).toContain('I feel stressed');
    });

    it('should add to existing session', async () => {
      // Send first message to create session
      const firstRes = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Hello, I need someone to talk to' });

      const sessionId = firstRes.body.data.session.id;

      // Send second message to same session
      const secondRes = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'I have been feeling anxious', sessionId });

      expect(secondRes.status).toBe(200);
      expect(secondRes.body.data.session.id).toBe(sessionId);
      expect(secondRes.body.data.session.messageCount).toBe(4); // 2 user + 2 assistant
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ message: 'Hello' });

      expect(res.status).toBe(401);
    });

    it('should return 400 for empty message', async () => {
      const res = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: '' });

      expect(res.status).toBe(400);
    });

    it('should handle FastAPI failure gracefully', async () => {
      apiClient.post.mockRejectedValueOnce(new Error('Connection refused'));

      const res = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Hello' });

      expect(res.status).toBe(200);
      expect(res.body.data.message.content).toContain('988');
    });
  });

  describe('GET /api/chat/sessions', () => {
    it('should return user sessions', async () => {
      // Create a session first
      await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Hello' });

      const res = await request(app)
        .get('/api/chat/sessions')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.sessions).toHaveLength(1);
      expect(res.body.data.pagination.total).toBe(1);
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app).get('/api/chat/sessions');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/chat/sessions/:sessionId/messages', () => {
    it('should return messages for a session', async () => {
      // Create session with message
      const chatRes = await request(app)
        .post('/api/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Tell me about coping strategies' });

      const sessionId = chatRes.body.data.session.id;

      const res = await request(app)
        .get(`/api/chat/sessions/${sessionId}/messages`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.messages.length).toBeGreaterThanOrEqual(2);
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .get(`/api/chat/sessions/${fakeId}/messages`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(404);
    });
  });
});
