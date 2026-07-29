"""Unit tests for NBA Stats system prompts."""

from app.prompts import NBA_STATS_SYSTEM_PROMPT


def test_nba_prompt_contains_all_tables():
    assert "firstargolisproject-338816.NBA_stats.Players" in NBA_STATS_SYSTEM_PROMPT
    assert "firstargolisproject-338816.NBA_stats.Player_Stats" in NBA_STATS_SYSTEM_PROMPT
    assert "firstargolisproject-338816.NBA_stats.Games" in NBA_STATS_SYSTEM_PROMPT
    assert "firstargolisproject-338816.NBA_stats.Team_Stats" in NBA_STATS_SYSTEM_PROMPT
    assert "firstargolisproject-338816.NBA_stats.Team_Histories" in NBA_STATS_SYSTEM_PROMPT


def test_nba_prompt_contains_security_constraints():
    assert "STRICT SELECT ONLY" in NBA_STATS_SYSTEM_PROMPT
    assert "CREATE" in NBA_STATS_SYSTEM_PROMPT
    assert "DROP" in NBA_STATS_SYSTEM_PROMPT
    assert "DELETE" in NBA_STATS_SYSTEM_PROMPT


def test_nba_prompt_contains_relationships():
    assert "Player_Stats.personId" in NBA_STATS_SYSTEM_PROMPT
    assert "Player_Stats.gameId" in NBA_STATS_SYSTEM_PROMPT
    assert "Team_Stats.gameId" in NBA_STATS_SYSTEM_PROMPT


def test_nba_prompt_contains_case_sensitivity_rule():
    assert "CRITICAL TABLE CASE SENSITIVITY" in NBA_STATS_SYSTEM_PROMPT
    assert "MUST use uppercase 'P', NEVER lowercase 'players'" in NBA_STATS_SYSTEM_PROMPT

