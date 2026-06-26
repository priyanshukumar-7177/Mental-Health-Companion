"""Tests for the conversation summarization service."""

import pytest
from unittest.mock import AsyncMock

from app.services.summarizer import summarize_conversation
from app.services.memory_service import get_session_history, get_message_count
from app.config import get_settings
from langchain_core.messages import HumanMessage, AIMessage

from tests.conftest import MockChatModelResponse


class TestSummarizer:
    """Tests for the summarize_conversation function."""

    @pytest.mark.asyncio
    async def test_no_summary_below_threshold(self, mock_chat_model):
        """Should return None when message count is below threshold."""
        session_id = "test-summary-1"
        history = get_session_history(session_id)

        # Add fewer messages than the threshold
        history.add_message(HumanMessage(content="Hello"))
        history.add_message(AIMessage(content="Hi there!"))

        result = await summarize_conversation(session_id, mock_chat_model)
        assert result is None

    @pytest.mark.asyncio
    async def test_summary_triggered_above_threshold(self, mock_chat_model):
        """Should return a summary when message count exceeds threshold."""
        session_id = "test-summary-2"
        history = get_session_history(session_id)
        settings = get_settings()

        # Add more messages than the threshold
        for i in range(settings.SUMMARIZATION_THRESHOLD + 2):
            history.add_message(HumanMessage(content=f"User message {i}"))
            history.add_message(AIMessage(content=f"AI response {i}"))

        result = await summarize_conversation(session_id, mock_chat_model)
        assert result is not None
        assert isinstance(result, str)
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_messages_reduced_after_summary(self, mock_chat_model):
        """After summarization, message count should be reduced."""
        session_id = "test-summary-3"
        history = get_session_history(session_id)
        settings = get_settings()

        # Add many messages
        for i in range(settings.SUMMARIZATION_THRESHOLD + 4):
            history.add_message(HumanMessage(content=f"Message {i}"))
            history.add_message(AIMessage(content=f"Response {i}"))

        original_count = get_message_count(session_id)
        await summarize_conversation(session_id, mock_chat_model)
        new_count = get_message_count(session_id)

        # Should have fewer messages after summarization (6 kept + 1 summary = 7)
        assert new_count < original_count
        assert new_count == 7  # 1 SystemMessage summary + 6 kept messages

    @pytest.mark.asyncio
    async def test_summary_preserves_recent_messages(self, mock_chat_model):
        """After summarization, the most recent 6 messages should be preserved."""
        session_id = "test-summary-4"
        history = get_session_history(session_id)
        settings = get_settings()

        # Add messages with identifiable content
        for i in range(settings.SUMMARIZATION_THRESHOLD + 2):
            history.add_message(HumanMessage(content=f"User message {i}"))
            history.add_message(AIMessage(content=f"AI response {i}"))

        total_before = len(history.messages)
        last_six_before = [msg.content for msg in history.messages[-6:]]

        await summarize_conversation(session_id, mock_chat_model)

        # Last 6 messages should still be there (after the summary SystemMessage)
        remaining_content = [msg.content for msg in history.messages[1:]]  # Skip SystemMessage
        assert remaining_content == last_six_before

    @pytest.mark.asyncio
    async def test_no_summary_for_nonexistent_session(self, mock_chat_model):
        """Should return None for a session that doesn't exist."""
        result = await summarize_conversation("nonexistent-session", mock_chat_model)
        assert result is None
