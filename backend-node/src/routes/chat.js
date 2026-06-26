/**
 * Chat routes — all require authentication.
 */

const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  sendMessage,
  getSessions,
  getSessionMessages,
} = require('../controllers/chatController');

const router = express.Router();

// All chat routes require authentication
router.use(authenticate);

// POST /api/chat — send a message
router.post('/', sendMessage);

// GET /api/chat/sessions — list user's sessions
router.get('/sessions', getSessions);

// GET /api/chat/sessions/:sessionId/messages — get messages for a session
router.get('/sessions/:sessionId/messages', getSessionMessages);

module.exports = router;
