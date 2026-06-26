"""Conversation memory service using modern LangChain patterns.

Uses ChatMessageHistory for per-session message storage and provides
a factory function compatible with RunnableWithMessageHistory.
"""

import logging
from langchain_core.chat_history import BaseChatMessageHistory
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage

logger = logging.getLogger(__name__)

# In-memory store keyed by session_id
_session_store: dict[str, "InMemoryChatHistory"] = {}


class InMemoryChatHistory(BaseChatMessageHistory):
    """Simple in-memory chat history implementation.

    Stores messages for a single conversation session.
    """

    def __init__(self) -> None:
        self._messages: list[BaseMessage] = []

    @property
    def messages(self) -> list[BaseMessage]:
        """Return all stored messages."""
        return self._messages

    def add_message(self, message: BaseMessage) -> None:
        """Add a single message to the history."""
        self._messages.append(message)

    def add_messages(self, messages: list[BaseMessage]) -> None:
        """Add multiple messages to the history."""
        self._messages.extend(messages)

    def clear(self) -> None:
        """Clear all messages from this session."""
        self._messages = []


def get_session_history(session_id: str) -> InMemoryChatHistory:
    """Factory function for RunnableWithMessageHistory.

    Returns the chat history for the given session, creating a new
    one if the session doesn't exist yet.

    Args:
        session_id: Unique identifier for the conversation session.

    Returns:
        InMemoryChatHistory instance for the session.
    """
    if session_id not in _session_store:
        logger.info("Creating new session history for session_id=%s", session_id)
        _session_store[session_id] = InMemoryChatHistory()
    return _session_store[session_id]


def get_message_count(session_id: str) -> int:
    """Return the number of messages in a session.

    Args:
        session_id: Unique identifier for the conversation session.

    Returns:
        Number of messages, or 0 if session doesn't exist.
    """
    if session_id not in _session_store:
        return 0
    return len(_session_store[session_id].messages)


def clear_session(session_id: str) -> None:
    """Clear all messages for a session.

    Args:
        session_id: Unique identifier for the conversation session.
    """
    if session_id in _session_store:
        _session_store[session_id].clear()
        logger.info("Cleared session history for session_id=%s", session_id)


def get_all_sessions() -> list[str]:
    """Return all active session IDs."""
    return list(_session_store.keys())


def reset_store() -> None:
    """Clear the entire session store. Used primarily for testing."""
    _session_store.clear()
