"""NBA Stats Specialized ADK Agent Definition."""

# NBA Stats Agent configuration
import os
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.integrations.bigquery import BigQueryToolset
from google.genai import types

from app.prompts import NBA_STATS_SYSTEM_PROMPT

# Instantiate BigQuery toolset
bq_toolset = BigQueryToolset()

root_agent = Agent(
    name="nba_stats_agent",
    model="gemini-3.5-flash",
    description="Answers questions about NBA basketball player stats, team stats, games, and team histories using BigQuery data.",
    instruction=NBA_STATS_SYSTEM_PROMPT,
    tools=[bq_toolset],
    generate_content_config=types.GenerateContentConfig(
        temperature=0.2,
    ),
)

app = App(
    root_agent=root_agent,
    name="app",
)
