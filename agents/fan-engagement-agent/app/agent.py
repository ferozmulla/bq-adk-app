"""Portland Picklers Fan Engagement Specialized ADK Agent Definition."""

import os
from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.integrations.bigquery import BigQueryToolset
from google.genai import types

from app.prompts import FAN_ENGAGEMENT_SYSTEM_PROMPT

# Instantiate BigQuery toolset
bq_toolset = BigQueryToolset()

root_agent = Agent(
    name="fan_engagement_agent",
    model="gemini-3.5-flash",
    description="Answers questions about Portland Picklers fan demographics, ticket sales, survey ratings, game attendance, and spending patterns using BigQuery data.",
    instruction=FAN_ENGAGEMENT_SYSTEM_PROMPT,
    tools=[bq_toolset],
    generate_content_config=types.GenerateContentConfig(
        temperature=0.2,
    ),
)

app = App(
    root_agent=root_agent,
    name="app",
)
