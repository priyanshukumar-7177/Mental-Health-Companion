/**
 * Chat controller — orchestrates message flow between client and FastAPI AI service.
 */

const Session = require('../models/Session');
const Message = require('../models/Message');
const apiClient = require('../utils/apiClient');

/**
 * Send a message and get AI response.
 * POST /api/chat
 */
async function sendMessage(req, res, next) {
  try {
    const { message, sessionId } = req.body;
    const userId = req.user.userId;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Message is required.',
      });
    }

    // Get or create session
    let session;
    if (sessionId) {
      session = await Session.findOne({ _id: sessionId, userId });
      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Session not found.',
        });
      }
    } else {
      // Create new session with title from first message
      const title = message.trim().substring(0, 50) + (message.length > 50 ? '...' : '');
      session = await Session.create({
        userId,
        title,
      });
    }

    // Save user message to database
    const userMessage = await Message.create({
      sessionId: session._id,
      role: 'user',
      content: message.trim(),
    });

    // Update session message count
    session.messageCount += 1;
    session.lastActivity = new Date();

    // Call FastAPI microservice
    let aiResponse;
    let sentimentFlag = 'SAFE';
    let summary = null;

    try {
      const fastApiResponse = await apiClient.post('/chat', {
        session_id: session._id.toString(),
        user_message: message.trim(),
        user_id: userId,
      });

      aiResponse = fastApiResponse.data.response;
      sentimentFlag = fastApiResponse.data.sentiment_flag || 'SAFE';
      summary = fastApiResponse.data.summary || null;
    } catch (apiError) {
      console.error('[Chat] FastAPI call failed:', apiError.message);
      aiResponse =
        "I'm here for you. I'm experiencing a temporary connection issue, " +
        "but please know your feelings are valid. If you need immediate support, " +
        "please call 988 (Suicide & Crisis Lifeline) or text HOME to 741741.";
    }

    // Save assistant response to database
    const assistantMessage = await Message.create({
      sessionId: session._id,
      role: 'assistant',
      content: aiResponse,
      sentimentFlag,
    });

    // Update session
    session.messageCount += 1;
    if (summary) {
      session.summary = summary;
    }

    // Auto-generate title from first message if it's the default
    if (session.title === 'New Conversation' && session.messageCount === 2) {
      session.title = message.trim().substring(0, 50) + (message.length > 50 ? '...' : '');
    }

    await session.save();

    res.status(200).json({
      success: true,
      data: {
        message: {
          id: assistantMessage._id,
          role: 'assistant',
          content: aiResponse,
          sentimentFlag,
          createdAt: assistantMessage.createdAt,
        },
        session: {
          id: session._id,
          title: session.title,
          messageCount: session.messageCount,
          lastActivity: session.lastActivity,
        },
        summary,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get user's chat sessions.
 * GET /api/chat/sessions
 */
async function getSessions(req, res, next) {
  try {
    const userId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      Session.find({ userId })
        .sort({ lastActivity: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Session.countDocuments({ userId }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        sessions,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get messages for a specific session.
 * GET /api/chat/sessions/:sessionId/messages
 */
async function getSessionMessages(req, res, next) {
  try {
    const userId = req.user.userId;
    const { sessionId } = req.params;
    const limit = parseInt(req.query.limit) || 50;
    const before = req.query.before; // cursor-based pagination

    // Verify session belongs to user
    const session = await Session.findOne({ _id: sessionId, userId });
    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found.',
      });
    }

    // Build query with optional cursor
    const query = { sessionId };
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        messages,
        session: {
          id: session._id,
          title: session.title,
          summary: session.summary,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendMessage, getSessions, getSessionMessages };
