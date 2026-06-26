"""Sentiment guardrails for crisis detection and safety interception.

This module provides keyword and pattern-based analysis to detect potential
crisis situations in user messages. When severe distress or self-harm
indicators are found, the system bypasses the LLM and returns immediate
crisis resources.

NOTE: This is NOT a substitute for professional clinical assessment.
"""

import re
import logging
from enum import Enum

logger = logging.getLogger(__name__)


class SeverityLevel(str, Enum):
    """Classification of message sentiment severity."""

    SAFE = "SAFE"
    ELEVATED = "ELEVATED"
    CRITICAL = "CRITICAL"


# --- Crisis Detection Patterns ---
# These patterns are checked case-insensitively against user messages.

CRITICAL_PATTERNS: list[re.Pattern] = [
    re.compile(pattern, re.IGNORECASE)
    for pattern in [
        r"\b(kill\s*(my|him|her)?self)\b",
        r"\b(end\s+my\s+life)\b",
        r"\b(want\s+to\s+die)\b",
        r"\b(wanna\s+die)\b",
        r"\b(sui[c]ide)\b",
        r"\b(self[- ]?harm)\b",
        r"\b(hurt\s+(my|him|her)?self)\b",
        r"\b(no\s+reason\s+to\s+live)\b",
        r"\b(better\s+off\s+dead)\b",
        r"\b(don'?t\s+want\s+to\s+(be\s+alive|exist|live))\b",
        r"\b(plan\s+to\s+(end|kill))\b",
        r"\b(cutting\s+(my|him|her)?self)\b",
        r"\b(overdose)\b",
        r"\b(jump\s+off)\b",
        r"\b(hang\s+(my|him|her)?self)\b",
        r"\b(take\s+my\s+(own\s+)?life)\b",
        r"\b(not\s+worth\s+living)\b",
        r"\b(can'?t\s+take\s+it\s+anymore)\b",
    ]
]

ELEVATED_PATTERNS: list[re.Pattern] = [
    re.compile(pattern, re.IGNORECASE)
    for pattern in [
        r"\b(feeling\s+hopeless)\b",
        r"\b(can'?t\s+go\s+on)\b",
        r"\b(extremely\s+(anxious|depressed|scared))\b",
        r"\b(panic\s+attack)\b",
        r"\b(nobody\s+cares)\b",
        r"\b(all\s+alone)\b",
        r"\b(can'?t\s+cope)\b",
        r"\b(everything\s+is\s+(pointless|meaningless))\b",
        r"\b(i\s+give\s+up)\b",
        r"\b(what'?s\s+the\s+point)\b",
        r"\b(hate\s+(my|him|her)?self)\b",
        r"\b(worthless)\b",
        r"\b(can'?t\s+stop\s+crying)\b",
        r"\b(breaking\s+down)\b",
        r"\b(falling\s+apart)\b",
        r"\b(no\s+one\s+understands)\b",
        r"\b(trapped)\b",
        r"\b(desperate)\b",
    ]
]


def analyze_sentiment(text: str) -> SeverityLevel:
    """Analyze user message text for crisis indicators.

    Args:
        text: The user's message to analyze.

    Returns:
        SeverityLevel indicating the detected risk level.
    """
    if not text or not text.strip():
        return SeverityLevel.SAFE

    # Check critical patterns first (highest priority)
    for pattern in CRITICAL_PATTERNS:
        if pattern.search(text):
            logger.warning("CRITICAL sentiment detected in message (pattern matched — details redacted for privacy)")
            return SeverityLevel.CRITICAL

    # Check elevated patterns
    for pattern in ELEVATED_PATTERNS:
        if pattern.search(text):
            logger.info("ELEVATED sentiment detected in message")
            return SeverityLevel.ELEVATED

    return SeverityLevel.SAFE


def get_crisis_response() -> str:
    """Return a compassionate crisis response with immediate resources.

    This response is sent directly to the user WITHOUT passing through
    the LLM when a CRITICAL severity level is detected.
    """
    return (
        "I hear you, and I want you to know that what you're feeling matters deeply. "
        "You don't have to face this alone — there are people who care and want to help "
        "right now.\n\n"
        "🆘 **Please reach out to one of these free, confidential resources:**\n\n"
        "• **988 Suicide & Crisis Lifeline** — Call or text **988** (available 24/7)\n"
        "• **Crisis Text Line** — Text **HOME** to **741741**\n"
        "• **International Association for Suicide Prevention** — "
        "https://www.iasp.info/resources/Crisis_Centres/\n\n"
        "If you're on a campus, your **student counseling center** is also there for you — "
        "they offer free, confidential support.\n\n"
        "You are not alone. You are valued. And reaching out for help is one of the "
        "bravest things you can do. 💚"
    )


def get_safety_context() -> str:
    """Return additional context to inject into the LLM prompt for ELEVATED messages.

    This guides the AI to respond with extra care and include resource mentions.
    """
    return (
        "IMPORTANT SAFETY CONTEXT: The user's message indicates elevated emotional distress. "
        "Respond with extra empathy and care. Validate their feelings without minimizing them. "
        "Gently mention that professional support is available (campus counseling, 988 Lifeline) "
        "without being pushy. Focus on active listening and emotional support. "
        "Do NOT attempt to diagnose or provide clinical advice."
    )
