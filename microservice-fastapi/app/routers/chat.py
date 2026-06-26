"""Chat router — main API endpoints for the AI chat service."""

import asyncio
import logging
from typing import Any

from fastapi import APIRouter, Request, HTTPException

from app.models.schemas import ChatRequest, ChatResponse, HealthResponse
from app.services.guardrails import (
    analyze_sentiment,
    get_crisis_response,
    get_safety_context,
    SeverityLevel,
)
from app.services.memory_service import get_message_count
from app.services.summarizer import summarize_conversation

logger = logging.getLogger(__name__)

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, req: Request) -> ChatResponse:
    """Process a chat message through the AI pipeline.

    Pipeline:
    1. Run sentiment guardrails on the user message
    2. If CRITICAL → return crisis response immediately (skip LLM)
    3. If ELEVATED → add safety context to input
    4. Invoke the LLM chain with conversation history
    5. Check if summarization threshold is reached
    6. Return the AI response with sentiment flag

    Args:
        request: The incoming chat request.
        req: The FastAPI request object (to access app state).

    Returns:
        ChatResponse with the AI's reply and metadata.
    """
    # Step 1: Sentiment guardrails
    severity = analyze_sentiment(request.user_message)
    logger.info(
        "Chat request: session_id=%s, severity=%s",
        request.session_id,
        severity.value,
    )

    # Step 2: Handle CRITICAL — bypass LLM entirely
    if severity == SeverityLevel.CRITICAL:
        crisis_response = get_crisis_response()
        return ChatResponse(
            response=crisis_response,
            sentiment_flag=SeverityLevel.CRITICAL.value,
            session_id=request.session_id,
            summary=None,
        )

    # Step 3: Prepare input (add safety context for ELEVATED)
    user_input = request.user_message
    if severity == SeverityLevel.ELEVATED:
        safety_context = get_safety_context()
        user_input = f"[{safety_context}]\n\nUser message: {user_input}"

    # Step 4: Invoke the LLM chain with history
    chain_with_history = req.app.state.chain_with_history
    config = {"configurable": {"session_id": request.session_id}}

    try:
        result = await chain_with_history.ainvoke(
            {"input": user_input},
            config=config,
        )

        # Extract text content from the response
        ai_response = result.content if hasattr(result, "content") else str(result)

    except Exception as exc:
        logger.error("LLM invocation failed: %s", str(exc), exc_info=True)
        ai_response = (
            "I'm here for you, and I want to help. I'm experiencing a temporary "
            "issue right now, but please know that your feelings are valid and important. "
            "If you need immediate support, please don't hesitate to reach out to the "
            "988 Suicide & Crisis Lifeline (call or text 988) or text HOME to 741741."
        )

    # Step 5: Check summarization threshold
    summary = None
    chat_model = req.app.state.chat_model
    try:
        summary = await summarize_conversation(request.session_id, chat_model)
    except Exception as exc:
        logger.error("Summarization error (non-fatal): %s", str(exc))

    # Step 6: Return response
    return ChatResponse(
        response=ai_response,
        sentiment_flag=severity.value,
        session_id=request.session_id,
        summary=summary,
    )


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Service health check endpoint."""
    return HealthResponse()
