"""Shared test fixtures for the FastAPI microservice tests."""

import pytest
from unittest.mock import AsyncMock, MagicMock, patch
from httpx import AsyncClient, ASGITransport

from app.services.memory_service import reset_store


class MockChatModelResponse:
    """Mock response object that mimics LangChain AI message."""

    def __init__(self, content: str = "I hear you, and your feelings are completely valid."):
        self.content = content


class MockChainWithHistory:
    """Mock for the RunnableWithMessageHistory chain."""

    def __init__(self, response_text: str = "I hear you, and your feelings are completely valid."):
        self.response_text = response_text

    async def ainvoke(self, inputs: dict, config: dict = None) -> MockChatModelResponse:
        """Mock async invocation returning a deterministic response."""
        return MockChatModelResponse(self.response_text)


@pytest.fixture(autouse=True)
def clear_memory():
    """Clear the in-memory session store before each test."""
    reset_store()
    yield
    reset_store()


@pytest.fixture
def mock_chain():
    """Provide a mock chain with deterministic responses."""
    return MockChainWithHistory()


@pytest.fixture
def mock_chat_model():
    """Provide a mock chat model for summarization tests."""
    model = AsyncMock()
    model.ainvoke = AsyncMock(
        return_value=MockChatModelResponse(
            "The user discussed feeling stressed about upcoming exams "
            "and was encouraged to try breathing exercises."
        )
    )
    return model


@pytest.fixture
async def async_client(mock_chain, mock_chat_model):
    """Create an async test client with mocked LLM dependencies."""
    from app.main import create_app

    app = create_app()

    # Inject mocked dependencies into app state
    app.state.chain_with_history = mock_chain
    app.state.chat_model = mock_chat_model
    app.state.llm = MagicMock()
    app.state.chain = MagicMock()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client
