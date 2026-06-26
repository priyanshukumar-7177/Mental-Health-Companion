"""FastAPI application entry point.

Initializes the LLM chain on startup via lifespan events,
configures CORS middleware, and mounts the chat router.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.services.llm_service import (
    create_llm,
    create_chat_model,
    create_chain,
    create_chain_with_history,
)
from app.services.memory_service import get_session_history
from app.routers import chat

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan — initialize LLM on startup, cleanup on shutdown."""
    settings = get_settings()

    logger.info("🚀 Initializing MindfulChat AI service...")

    try:
        # Initialize the LLM pipeline
        llm = create_llm(settings)
        chat_model = create_chat_model(llm)
        chain = create_chain(chat_model)
        chain_with_history = create_chain_with_history(chain, get_session_history)

        # Store in app state for access in route handlers
        app.state.llm = llm
        app.state.chat_model = chat_model
        app.state.chain = chain
        app.state.chain_with_history = chain_with_history

        logger.info("✅ LLM pipeline initialized successfully")

    except Exception as exc:
        logger.error("❌ Failed to initialize LLM pipeline: %s", str(exc))
        logger.warning("Service will start but chat functionality may be impaired")
        app.state.llm = None
        app.state.chat_model = None
        app.state.chain = None
        app.state.chain_with_history = None

    yield

    # Cleanup on shutdown
    logger.info("🛑 Shutting down MindfulChat AI service...")


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    settings = get_settings()

    app = FastAPI(
        title="MindfulChat AI Service",
        description="AI microservice for the MindfulChat Mental Health Companion Chatbot",
        version="1.0.0",
        lifespan=lifespan,
    )

    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Mount routers
    app.include_router(chat.router)

    @app.get("/")
    async def root():
        """Root endpoint — service info."""
        return {
            "service": "MindfulChat AI Microservice",
            "version": "1.0.0",
            "docs": "/docs",
            "health": "/health",
        }

    return app


# Create the application instance
app = create_app()
