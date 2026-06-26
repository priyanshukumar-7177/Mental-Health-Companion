/**
 * Message model — stores individual chat messages within a session.
 */

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
    },
    sentimentFlag: {
      type: String,
      enum: ['SAFE', 'ELEVATED', 'CRITICAL'],
      default: 'SAFE',
    },
  },
  {
    timestamps: true,
  }
);

// Index for paginated message retrieval within a session
messageSchema.index({ sessionId: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
