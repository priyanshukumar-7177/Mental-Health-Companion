/**
 * Mood controller — handles daily mood logging and history retrieval.
 */

const Joi = require('joi');
const MoodEntry = require('../models/MoodEntry');

const moodSchema = Joi.object({
  mood: Joi.number().integer().min(1).max(5).required().messages({
    'number.min': 'Mood must be between 1 and 5.',
    'number.max': 'Mood must be between 1 and 5.',
    'any.required': 'Mood value is required.',
  }),
  emoji: Joi.string().required(),
  note: Joi.string().max(500).allow('').optional(),
});

/**
 * Log today's mood (upsert — one entry per day per user).
 * POST /api/mood
 */
async function logMood(req, res, next) {
  try {
    const { error, value } = moodSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details.map((d) => d.message).join(', '),
      });
    }

    const userId = req.user.userId;
    const { mood, emoji, note } = value;

    // Normalize to start of day (UTC)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Upsert — create or update today's mood entry
    const entry = await MoodEntry.findOneAndUpdate(
      { userId, date: today },
      { mood, emoji, note: note || '', date: today, userId },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: { entry },
    });
  } catch (err) {
    // Handle duplicate key error on concurrent requests
    if (err.code === 11000) {
      return res.status(200).json({
        success: true,
        data: { message: 'Mood already logged for today.' },
      });
    }
    next(err);
  }
}

/**
 * Get mood history for the last 30 days.
 * GET /api/mood/history
 */
async function getMoodHistory(req, res, next) {
  try {
    const userId = req.user.userId;
    const days = parseInt(req.query.days) || 30;

    const startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() - days);
    startDate.setUTCHours(0, 0, 0, 0);

    const entries = await MoodEntry.find({
      userId,
      date: { $gte: startDate },
    })
      .sort({ date: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { entries },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { logMood, getMoodHistory };
