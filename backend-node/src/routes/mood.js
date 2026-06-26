/**
 * Mood routes — all require authentication.
 */

const express = require('express');
const { authenticate } = require('../middleware/auth');
const { logMood, getMoodHistory } = require('../controllers/moodController');

const router = express.Router();

// All mood routes require authentication
router.use(authenticate);

// POST /api/mood — log today's mood
router.post('/', logMood);

// GET /api/mood/history — get mood history
router.get('/history', getMoodHistory);

module.exports = router;
