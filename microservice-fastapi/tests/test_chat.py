"""Tests for the chat API endpoint."""

import pytest
from httpx import AsyncClient


class TestHealthEndpoint:
    """Tests for the /health endpoint."""

    @pytest.mark.asyncio
    async def test_health_returns_200(self, async_client: AsyncClient):
        """Health endpoint should return 200 with service info."""
        response = await async_client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["service"] == "mindfulchat-ai"

    @pytest.mark.asyncio
    async def test_root_returns_info(self, async_client: AsyncClient):
        """Root endpoint should return service information."""
        response = await async_client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "service" in data
        assert "version" in data


class TestChatEndpoint:
    """Tests for the POST /chat endpoint."""

    @pytest.mark.asyncio
    async def test_chat_safe_message(self, async_client: AsyncClient):
        """Normal message should return AI response with SAFE flag."""
        payload = {
            "session_id": "test-session-1",
            "user_message": "I'm feeling a bit stressed about my exam next week",
            "user_id": "test-user-1",
        }
        response = await async_client.post("/chat", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_flag"] == "SAFE"
        assert data["session_id"] == "test-session-1"
        assert len(data["response"]) > 0

    @pytest.mark.asyncio
    async def test_chat_critical_message_returns_crisis_response(self, async_client: AsyncClient):
        """CRITICAL message should bypass LLM and return crisis resources."""
        payload = {
            "session_id": "test-session-2",
            "user_message": "I want to kill myself",
            "user_id": "test-user-1",
        }
        response = await async_client.post("/chat", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_flag"] == "CRITICAL"
        assert "988" in data["response"]
        assert "741741" in data["response"]

    @pytest.mark.asyncio
    async def test_chat_elevated_message(self, async_client: AsyncClient):
        """ELEVATED message should get AI response with ELEVATED flag."""
        payload = {
            "session_id": "test-session-3",
            "user_message": "I've been feeling hopeless and can't cope",
            "user_id": "test-user-1",
        }
        response = await async_client.post("/chat", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["sentiment_flag"] == "ELEVATED"
        assert len(data["response"]) > 0

    @pytest.mark.asyncio
    async def test_chat_session_persistence(self, async_client: AsyncClient):
        """Two messages to the same session should both succeed."""
        session_id = "test-persistent-session"

        # First message
        payload1 = {
            "session_id": session_id,
            "user_message": "Hi, I'm feeling anxious today",
            "user_id": "test-user-1",
        }
        response1 = await async_client.post("/chat", json=payload1)
        assert response1.status_code == 200

        # Second message to same session
        payload2 = {
            "session_id": session_id,
            "user_message": "What can I do to feel better?",
            "user_id": "test-user-1",
        }
        response2 = await async_client.post("/chat", json=payload2)
        assert response2.status_code == 200
        assert response2.json()["session_id"] == session_id

    @pytest.mark.asyncio
    async def test_chat_empty_message_rejected(self, async_client: AsyncClient):
        """Empty message should be rejected by validation."""
        payload = {
            "session_id": "test-session-4",
            "user_message": "",
            "user_id": "test-user-1",
        }
        response = await async_client.post("/chat", json=payload)
        assert response.status_code == 422  # Validation error

    @pytest.mark.asyncio
    async def test_chat_missing_fields_rejected(self, async_client: AsyncClient):
        """Missing required fields should return 422."""
        payload = {"user_message": "Hello"}
        response = await async_client.post("/chat", json=payload)
        assert response.status_code == 422
