/**
 * MoodEntry model — daily mood log for users.
 */

const mongoose = require('mongoose');

const moodEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mood: {
      type: Number,
      required: [true, 'Mood value is required'],
      min: 1,
      max: 5,
    },
    emoji: {
      type: String,
      required: [true, 'Mood emoji is required'],
    },
    note: {
      type: String,
      default: '',
      maxlength: 500,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index — one mood entry per user per day
moodEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('MoodEntry', moodEntrySchema);
