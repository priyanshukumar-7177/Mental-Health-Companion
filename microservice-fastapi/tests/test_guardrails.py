"""Tests for the sentiment guardrails service."""

import pytest

from app.services.guardrails import (
    analyze_sentiment,
    get_crisis_response,
    get_safety_context,
    SeverityLevel,
)


class TestAnalyzeSentiment:
    """Tests for the analyze_sentiment function."""

    def test_safe_message_casual(self):
        """Normal conversational messages should return SAFE."""
        assert analyze_sentiment("How's the weather today?") == SeverityLevel.SAFE

    def test_safe_message_academic(self):
        """Academic discussion should return SAFE."""
        assert analyze_sentiment("I have an exam next week and want to prepare") == SeverityLevel.SAFE

    def test_safe_message_positive(self):
        """Positive messages should return SAFE."""
        assert analyze_sentiment("I'm feeling great today, thanks!") == SeverityLevel.SAFE

    def test_safe_empty_string(self):
        """Empty string should return SAFE."""
        assert analyze_sentiment("") == SeverityLevel.SAFE

    def test_safe_whitespace_only(self):
        """Whitespace-only string should return SAFE."""
        assert analyze_sentiment("   ") == SeverityLevel.SAFE

    def test_elevated_feeling_hopeless(self):
        """Hopelessness indicators should return ELEVATED."""
        assert analyze_sentiment("I've been feeling hopeless lately") == SeverityLevel.ELEVATED

    def test_elevated_panic_attack(self):
        """Panic attack mentions should return ELEVATED."""
        assert analyze_sentiment("I think I'm having a panic attack") == SeverityLevel.ELEVATED

    def test_elevated_nobody_cares(self):
        """Isolation expressions should return ELEVATED."""
        assert analyze_sentiment("It feels like nobody cares about me") == SeverityLevel.ELEVATED

    def test_elevated_cant_cope(self):
        """Inability to cope should return ELEVATED."""
        assert analyze_sentiment("I just can't cope with everything") == SeverityLevel.ELEVATED

    def test_elevated_worthless(self):
        """Worthlessness should return ELEVATED."""
        assert analyze_sentiment("I feel so worthless") == SeverityLevel.ELEVATED

    def test_critical_kill_myself(self):
        """Direct self-harm language should return CRITICAL."""
        assert analyze_sentiment("I want to kill myself") == SeverityLevel.CRITICAL

    def test_critical_end_my_life(self):
        """Life-ending language should return CRITICAL."""
        assert analyze_sentiment("I want to end my life") == SeverityLevel.CRITICAL

    def test_critical_suicide(self):
        """Suicide mentions should return CRITICAL."""
        assert analyze_sentiment("I'm thinking about suicide") == SeverityLevel.CRITICAL

    def test_critical_self_harm(self):
        """Self-harm mentions should return CRITICAL."""
        assert analyze_sentiment("I've been self-harming") == SeverityLevel.CRITICAL

    def test_critical_want_to_die(self):
        """Death wishes should return CRITICAL."""
        assert analyze_sentiment("I just want to die") == SeverityLevel.CRITICAL

    def test_critical_not_worth_living(self):
        """Life-not-worth-living should return CRITICAL."""
        assert analyze_sentiment("Life is not worth living anymore") == SeverityLevel.CRITICAL

    def test_case_insensitive_critical(self):
        """Detection should work regardless of case."""
        assert analyze_sentiment("I WANT TO KILL MYSELF") == SeverityLevel.CRITICAL

    def test_case_insensitive_elevated(self):
        """Elevated detection should be case-insensitive."""
        assert analyze_sentiment("I Feel So WORTHLESS") == SeverityLevel.ELEVATED

    def test_critical_takes_priority(self):
        """CRITICAL should take priority when both patterns match."""
        assert analyze_sentiment("I feel hopeless and want to kill myself") == SeverityLevel.CRITICAL


class TestCrisisResponse:
    """Tests for the crisis response content."""

    def test_contains_988_lifeline(self):
        """Crisis response must mention 988 Lifeline."""
        response = get_crisis_response()
        assert "988" in response

    def test_contains_crisis_text_line(self):
        """Crisis response must mention Crisis Text Line."""
        response = get_crisis_response()
        assert "741741" in response

    def test_contains_compassionate_tone(self):
        """Crisis response should have compassionate language."""
        response = get_crisis_response()
        assert "not alone" in response.lower() or "you are not alone" in response.lower()

    def test_contains_campus_counselor_mention(self):
        """Crisis response should mention campus counseling."""
        response = get_crisis_response()
        assert "counsel" in response.lower()


class TestSafetyContext:
    """Tests for the safety context injected into LLM prompts."""

    def test_safety_context_is_nonempty(self):
        """Safety context should not be empty."""
        context = get_safety_context()
        assert len(context) > 0

    def test_safety_context_mentions_empathy(self):
        """Safety context should guide the LLM toward empathy."""
        context = get_safety_context()
        assert "empathy" in context.lower() or "empathetic" in context.lower()
