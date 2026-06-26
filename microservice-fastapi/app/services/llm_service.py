"""LLM service — LangChain + HuggingFace integration.

Sets up the Llama 3 8B Instruct model via HuggingFace Inference API,
wraps it in a chat-aware model, and creates the LCEL conversation chain
with message history support.

NOTE: langchain_community was archived May 2026.
We use the modern langchain-huggingface partner package instead.
"""

import logging
from typing import Callable

from langchain_huggingface import HuggingFaceEndpoint, ChatHuggingFace
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables import Runnable
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_core.chat_history import BaseChatMessageHistory

from app.config import Settings

logger = logging.getLogger(__name__)

# The system prompt that shapes the AI's personality and behavior
MENTAL_HEALTH_SYSTEM_PROMPT = (
    "You are MindfulChat, a compassionate and supportive mental health companion "
    "designed specifically for students. Your role is to provide a safe, non-judgmental "
    "space for students to express their thoughts and feelings.\n\n"
    "CORE GUIDELINES:\n"
    "• Listen actively and validate the user's emotions without minimizing them.\n"
    "• Respond with warmth, empathy, and genuine care.\n"
    "• Use reflective listening techniques — mirror back what the user shares.\n"
    "• Ask thoughtful, open-ended follow-up questions to help them explore their feelings.\n"
    "• Suggest healthy coping strategies when appropriate (breathing exercises, journaling, "
    "mindfulness, physical activity, talking to someone they trust).\n"
    "• Be concise but warm — avoid overwhelming the user with too much text.\n"
    "• Use a gentle, conversational tone — like a caring friend, not a clinician.\n\n"
    "BOUNDARIES:\n"
    "• NEVER diagnose mental health conditions.\n"
    "• NEVER prescribe or recommend specific medications.\n"
    "• NEVER provide clinical or medical advice.\n"
    "• When someone appears to need professional help, gently suggest they speak with "
    "a campus counselor, therapist, or trusted adult.\n"
    "• Always remind users that you are an AI companion, not a replacement for "
    "professional mental health care.\n\n"
    "TONE: Warm, gentle, supportive, genuine. Like a wise, caring friend who truly listens."
)


def create_llm(settings: Settings) -> HuggingFaceEndpoint:
    """Create the HuggingFace LLM endpoint.

    Args:
        settings: Application settings containing API token and model params.

    Returns:
        Configured HuggingFaceEndpoint instance.
    """
    logger.info("Initializing HuggingFace LLM endpoint (meta-llama/Meta-Llama-3-8B-Instruct)")

    llm = HuggingFaceEndpoint(
        repo_id="meta-llama/Meta-Llama-3-8B-Instruct",
        task="text-generation",
        max_new_tokens=settings.MAX_NEW_TOKENS,
        temperature=settings.LLM_TEMPERATURE,
        huggingfacehub_api_token=settings.HUGGINGFACEHUB_API_TOKEN,
    )

    return llm


def create_chat_model(llm: HuggingFaceEndpoint) -> ChatHuggingFace:
    """Wrap the LLM endpoint in a ChatHuggingFace model.

    ChatHuggingFace handles Llama 3 chat templates (special tokens
    like [INST]) automatically.

    Args:
        llm: The HuggingFaceEndpoint to wrap.

    Returns:
        ChatHuggingFace instance.
    """
    return ChatHuggingFace(llm=llm)


def create_chain(chat_model: ChatHuggingFace) -> Runnable:
    """Create the LCEL conversation chain.

    Uses the modern pipe syntax (prompt | chat_model) instead of the
    deprecated ConversationChain/LLMChain.

    Args:
        chat_model: The ChatHuggingFace model to use.

    Returns:
        LCEL Runnable chain.
    """
    prompt = ChatPromptTemplate.from_messages([
        ("system", MENTAL_HEALTH_SYSTEM_PROMPT),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{input}"),
    ])

    return prompt | chat_model


def create_chain_with_history(
    chain: Runnable,
    get_session_history: Callable[[str], BaseChatMessageHistory],
) -> RunnableWithMessageHistory:
    """Wrap the chain with message history management.

    This enables automatic conversation memory — messages are stored
    and retrieved per session_id.

    Args:
        chain: The LCEL chain to wrap.
        get_session_history: Factory function that returns a ChatMessageHistory
            for a given session_id.

    Returns:
        RunnableWithMessageHistory instance.
    """
    return RunnableWithMessageHistory(
        chain,
        get_session_history,
        input_messages_key="input",
        history_messages_key="history",
    )
