"""Pydantic request/response schemas for the chat API."""

from typing import Optional
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Incoming chat message from the Node.js backend."""

    session_id: str = Field(..., description="Unique session identifier")
    user_message: str = Field(..., min_length=1, max_length=4000, description="User's message text")
    user_id: str = Field(..., description="Authenticated user identifier")


class ChatResponse(BaseModel):
    """Response returned to the Node.js backend."""

    response: str = Field(..., description="AI-generated response text")
    sentiment_flag: str = Field(default="SAFE", description="Sentiment classification: SAFE, ELEVATED, or CRITICAL")
    session_id: str = Field(..., description="Session identifier")
    summary: Optional[str] = Field(default=None, description="Conversation summary if threshold was reached")


class HealthResponse(BaseModel):
    """Health check response."""

    status: str = "healthy"
    version: str = "1.0.0"
    service: str = "mindfulchat-ai"
