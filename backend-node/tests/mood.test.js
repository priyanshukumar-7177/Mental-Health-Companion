/**
 * Mood endpoint tests.
 */

require('./setup');
const request = require('supertest');
const app = require('../src/server');

describe('Mood Endpoints', () => {
  let accessToken;

  beforeEach(async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'mooduser@student.edu',
      password: 'SecurePass123',
      displayName: 'Mood User',
    });
    accessToken = res.body.data.accessToken;
  });

  describe('POST /api/mood', () => {
    it('should log a mood entry', async () => {
      const res = await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 4, emoji: '😊', note: 'Feeling good today' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.entry.mood).toBe(4);
      expect(res.body.data.entry.emoji).toBe('😊');
    });

    it('should upsert mood for the same day', async () => {
      // Log first mood
      await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 3, emoji: '😐' });

      // Update mood for same day
      const res = await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 5, emoji: '😊', note: 'Changed my mind, great day!' });

      expect(res.status).toBe(200);
      expect(res.body.data.entry.mood).toBe(5);
    });

    it('should return 400 for invalid mood value', async () => {
      const res = await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 6, emoji: '🤩' });

      expect(res.status).toBe(400);
    });

    it('should return 400 for mood below minimum', async () => {
      const res = await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 0, emoji: '😔' });

      expect(res.status).toBe(400);
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .post('/api/mood')
        .send({ mood: 3, emoji: '😐' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/mood/history', () => {
    it('should return mood history', async () => {
      // Log a mood first
      await request(app)
        .post('/api/mood')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ mood: 4, emoji: '😊' });

      const res = await request(app)
        .get('/api/mood/history')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.entries).toHaveLength(1);
      expect(res.body.data.entries[0].mood).toBe(4);
    });

    it('should return empty array when no moods logged', async () => {
      const res = await request(app)
        .get('/api/mood/history')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.entries).toHaveLength(0);
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app).get('/api/mood/history');
      expect(res.status).toBe(401);
    });
  });
});
