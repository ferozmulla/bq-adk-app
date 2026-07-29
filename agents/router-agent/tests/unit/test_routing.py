"""Unit tests for Router Agent system prompt and classification rules."""

from app.prompts import ROUTER_SYSTEM_PROMPT


def test_router_prompt_contains_domains():
    assert "nba_stats_agent" in ROUTER_SYSTEM_PROMPT
    assert "fan_engagement_agent" in ROUTER_SYSTEM_PROMPT


def test_router_prompt_contains_rejection_rules():
    assert "Cross-Dataset Queries" in ROUTER_SYSTEM_PROMPT
    assert "Out-of-Scope Queries" in ROUTER_SYSTEM_PROMPT


def test_router_prompt_contains_example_refusals():
    assert "I am unable to answer queries that combine data across different datasets" in ROUTER_SYSTEM_PROMPT
    assert "I am a data assistant specialized in two areas" in ROUTER_SYSTEM_PROMPT
