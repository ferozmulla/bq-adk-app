"""Unit tests for Portland Picklers Fan Engagement system prompts."""

from app.prompts import FAN_ENGAGEMENT_SYSTEM_PROMPT


def test_fan_prompt_contains_all_tables():
    assert "picklers_fan_profile_bronze" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "picklers_game_info_bronze" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "picklers_ticket_sales_bronze" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "picklers_postgame_survey_bronze" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "picklers_historic_fan_attributes_bronze" in FAN_ENGAGEMENT_SYSTEM_PROMPT


def test_fan_prompt_contains_security_constraints():
    assert "STRICT SELECT ONLY" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "CREATE" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "DROP" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "DELETE" in FAN_ENGAGEMENT_SYSTEM_PROMPT


def test_fan_prompt_contains_join_keys():
    assert "fan_email" in FAN_ENGAGEMENT_SYSTEM_PROMPT
    assert "game_id" in FAN_ENGAGEMENT_SYSTEM_PROMPT
