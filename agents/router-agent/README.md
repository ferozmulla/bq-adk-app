# Router Agent (`adk-router-agent`)

The **Router Agent** is the entrypoint orchestrator of the ADK Data Agents multi-agent platform. Built using Google Agent Development Kit (ADK) Python SDK and deployed to Vertex AI Agent Runtime (`us-central1`).

---

## Model & Architecture

- **Model:** `gemini-3.5-flash` (`GOOGLE_CLOUD_LOCATION=global`)
- **Protocol:** Remote A2A (Agent-to-Agent) protocol.
- **Authentication:** Injects Google OAuth2 Bearer tokens (`GoogleAuth`) into `httpx.AsyncClient` when fetching remote sub-agent Agent Cards from Agent Runtime endpoints.

---

## Delegated Sub-Agents

1. **NBA Stats Agent (`nba_stats_agent`):** Handles NBA player, game, team, and season performance statistics questions against `firstargolisproject-338816.NBA_stats`.
2. **Fan Engagement Agent (`fan_engagement_agent`):** Handles Portland Picklers fan profile, demographics, survey, and ticketing questions against `firstargolisproject-338816.portland_fans_bronze`.

---

## Production Deployment

- **Engine Resource Name:** `projects/439242279983/locations/us-central1/reasoningEngines/3532389461683863552`
- **Service Account:** `router-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com` (`roles/aiplatform.user`)

```bash
# Test locally
agents-cli run "Which NBA team had the most wins in 2023?"

# Deploy to Agent Runtime
agents-cli deploy
```
