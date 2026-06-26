"""Async conversation summarization service.

Triggers when a conversation exceeds the configured message threshold,
summarizes older messages to preserve context while managing token limits,
and injects the summary back into the conversation as a SystemMessage.
"""

import asyncio
import logging
from typing import Optional

from langchain_core.messages import SystemMessage, BaseMessage
from langchain_core.prompts import ChatPromptTemplate

from app.config import get_settings
from app.services.memory_service import get_session_history, get_message_count

logger = logging.getLogger(__name__)

SUMMARIZATION_PROMPT = ChatPromptTemplate.from_messages([
    (
        "system",
        "You are a conversation summarizer for a mental health support chatbot. "
        "Summarize the following conversation history concisely, preserving:\n"
        "1. Key emotional themes and concerns the user has shared\n"
        "2. Any coping strategies or advice that was discussed\n"
        "3. The overall emotional trajectory of the conversation\n"
        "4. Any important personal details the user shared (without being overly specific)\n\n"
        "Keep the summary warm and empathetic in tone. Be concise but thorough.\n"
        "Write in third person (e.g., 'The user expressed...')."
    ),
    (
        "human",
        "Please summarize this conversation:\n\n{conversation_text}"
    ),
])


def _format_messages_for_summary(messages: list[BaseMessage]) -> str:
    """Format a list of messages into readable text for summarization.

    Args:
        messages: List of LangChain messages to format.

    Returns:
        Formatted string representation of the conversation.
    """
    lines = []
    for msg in messages:
        if hasattr(msg, "type"):
            role = msg.type.capitalize()
        else:
            role = "Unknown"
        lines.append(f"{role}: {msg.content}")
    return "\n".join(lines)


async def summarize_conversation(session_id: str, chat_model) -> Optional[str]:
    """Summarize a conversation if it exceeds the message threshold.

    When triggered, this function:
    1. Takes all messages except the last 6
    2. Sends them through the summarization chain
    3. Replaces the older messages with a SystemMessage containing the summary
    4. Returns the summary string

    Args:
        session_id: The session to potentially summarize.
        chat_model: The LangChain chat model to use for summarization.

    Returns:
        The summary string if summarization was performed, None otherwise.
    """
    settings = get_settings()
    message_count = get_message_count(session_id)

    if message_count < settings.SUMMARIZATION_THRESHOLD:
        return None

    logger.info(
        "Summarization triggered for session_id=%s (message_count=%d, threshold=%d)",
        session_id,
        message_count,
        settings.SUMMARIZATION_THRESHOLD,
    )

    history = get_session_history(session_id)
    all_messages = history.messages

    # Keep the last 6 messages intact, summarize everything before
    messages_to_summarize = all_messages[:-6]
    messages_to_keep = all_messages[-6:]

    if not messages_to_summarize:
        return None

    # Format older messages for the summarization prompt
    conversation_text = _format_messages_for_summary(messages_to_summarize)

    try:
        # Build and invoke the summarization chain
        chain = SUMMARIZATION_PROMPT | chat_model
        result = await chain.ainvoke({"conversation_text": conversation_text})

        summary_text = result.content if hasattr(result, "content") else str(result)

        # Replace the history: summary as SystemMessage + recent messages
        history.clear()
        history.add_message(
            SystemMessage(content=f"Previous conversation summary: {summary_text}")
        )
        history.add_messages(messages_to_keep)

        logger.info(
            "Summarization complete for session_id=%s. Reduced from %d to %d messages.",
            session_id,
            message_count,
            len(history.messages),
        )

        return summary_text

    except Exception as exc:
        logger.error(
            "Summarization failed for session_id=%s: %s",
            session_id,
            str(exc),
            exc_info=True,
        )
        return None
