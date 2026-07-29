"""Router ADK Agent Definition."""

import importlib.util
import os
import sys

import google.auth
from google.auth.transport.requests import Request
import httpx

from google.adk.agents import Agent
from google.adk.apps import App
from google.genai import types

from app.prompts import ROUTER_SYSTEM_PROMPT


class GoogleAuth(httpx.Auth):
    """Google OAuth2 bearer token authentication for httpx client."""
    def __init__(self):
        self.credentials, _ = google.auth.default()

    def auth_flow(self, request):
        if not self.credentials.valid:
            self.credentials.refresh(Request())
        request.headers["Authorization"] = f"Bearer {self.credentials.token}"
        yield request


use_remote = os.getenv("USE_REMOTE_A2A", "true").lower() == "true"

sub_agents = []

if use_remote:
    from google.adk.agents.remote_a2a_agent import RemoteA2aAgent

    async_client = httpx.AsyncClient(auth=GoogleAuth(), timeout=60.0)

    nba_url = os.getenv(
        "NBA_AGENT_ENDPOINT",
        "https://us-central1-aiplatform.googleapis.com/reasoningEngines/v1/projects/439242279983/locations/us-central1/reasoningEngines/7328923947557191680/api/a2a/app"
    )
    fan_url = os.getenv(
        "FAN_AGENT_ENDPOINT",
        "https://us-central1-aiplatform.googleapis.com/reasoningEngines/v1/projects/439242279983/locations/us-central1/reasoningEngines/6797499191527473152/api/a2a/app"
    )

    nba_card = nba_url if nba_url.endswith("agent-card.json") else f"{nba_url.rstrip('/')}/.well-known/agent-card.json"
    fan_card = fan_url if fan_url.endswith("agent-card.json") else f"{fan_url.rstrip('/')}/.well-known/agent-card.json"

    nba_sub_agent = RemoteA2aAgent(
        name="nba_stats_agent",
        description="Answers questions about NBA basketball player stats, games, teams, and team histories using BigQuery.",
        agent_card=nba_card,
        httpx_client=async_client,
    )
    fan_sub_agent = RemoteA2aAgent(
        name="fan_engagement_agent",
        description="Answers questions about Portland Picklers fan demographics, ticket sales, survey ratings, game attendance, and spending patterns.",
        agent_card=fan_card,
        httpx_client=async_client,
    )
    sub_agents = [nba_sub_agent, fan_sub_agent]
else:
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    nba_path = os.path.join(base_dir, "nba-stats-agent")
    fan_path = os.path.join(base_dir, "fan-engagement-agent")

    if os.path.exists(nba_path) and os.path.exists(fan_path):
        def load_subagent(agent_dir, agent_name, description):
            saved_app_modules = {k: v for k, v in sys.modules.items() if k == "app" or k.startswith("app.")}
            for k in list(saved_app_modules.keys()):
                del sys.modules[k]

            orig_sys_path = list(sys.path)
            sys.path.insert(0, agent_dir)
            try:
                agent_file = os.path.join(agent_dir, "app", "agent.py")
                spec = importlib.util.spec_from_file_location(f"{agent_name}_module", agent_file)
                mod = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(mod)
                agent_obj = mod.root_agent
                agent_obj.name = agent_name
                agent_obj.description = description
                return agent_obj
            finally:
                sys.path = orig_sys_path
                for k in list(sys.modules.keys()):
                    if k == "app" or k.startswith("app."):
                        del sys.modules[k]
                sys.modules.update(saved_app_modules)

        nba_sub_agent = load_subagent(
            nba_path,
            "nba_stats_agent",
            "Answers questions about NBA basketball player stats, games, teams, and team histories using BigQuery."
        )

        fan_sub_agent = load_subagent(
            fan_path,
            "fan_engagement_agent",
            "Answers questions about Portland Picklers fan demographics, ticket sales, survey ratings, game attendance, and spending patterns."
        )

        sub_agents = [nba_sub_agent, fan_sub_agent]

root_agent = Agent(
    name="router_agent",
    model="gemini-3.5-flash",
    description="Routes questions to NBA Stats Agent or Fan Engagement Agent, or declines out-of-scope/cross-dataset queries.",
    instruction=ROUTER_SYSTEM_PROMPT,
    sub_agents=sub_agents,
    generate_content_config=types.GenerateContentConfig(
        temperature=0.0,
    ),
)

app = App(
    root_agent=root_agent,
    name="app",
)
