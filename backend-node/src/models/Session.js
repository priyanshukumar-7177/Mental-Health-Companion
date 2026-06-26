/**
 * Session model — represents a chat conversation session.
 */

const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
      maxlength: 100,
    },
    summary: {
      type: String,
      default: '',
    },
    messageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for listing user's sessions sorted by activity
sessionSchema.index({ userId: 1, lastActivity: -1 });

module.exports = mongoose.model('Session', sessionSchema);
