# ADK Data Agents — Architecture Documentation

## Overview
ADK Data Agents is a multi-agent conversational analytics platform that translates natural-language questions into BigQuery SQL queries and formats data-backed responses for technical stakeholders.

## System Architecture

```mermaid
graph TB
    subgraph "Presentation Layer (Cloud Run)"
        UI["React Chat SPA + Express Proxy<br/>Shadcn/ui + Tailwind v4"]
    end

    subgraph "Agent Layer (Agent Runtime)"
        Router["Router Agent<br/>(Gemini 2.5 Flash)"]
        NBA["NBA Stats Agent<br/>(Gemini 2.5 Flash)"]
        Fan["Fan Engagement Agent<br/>(Gemini 2.5 Flash)"]
    end

    subgraph "Data Layer (BigQuery)"
        DS1["firstargolisproject-338816.NBA_stats<br/>(5 tables)"]
        DS2["firstargolisproject-338816.portland_fans_bronze<br/>(7 tables)"]
    end

    UI -->|HTTPS POST| Router
    Router -->|Remote A2A| NBA
    Router -->|Remote A2A| Fan
    NBA -->|BigQueryToolset| DS1
    Fan -->|BigQueryToolset| DS2
```

## Security & IAM Model
- **Router Agent SA (`router-agent-sa`):** `roles/aiplatform.user`. Zero BigQuery access.
- **NBA Stats Agent SA (`nba-agent-sa`):** `roles/bigquery.jobUser`, `roles/aiplatform.user`, `roles/bigquery.dataViewer` on `NBA_stats`.
- **Fan Engagement Agent SA (`fan-agent-sa`):** `roles/bigquery.jobUser`, `roles/aiplatform.user`, `roles/bigquery.dataViewer` on `portland_fans_bronze`.
- **Frontend SA (`frontend-sa`):** `roles/secretmanager.secretAccessor`. Zero BigQuery access.

## Data Schema Summary
- **`NBA_stats`:** `Players`, `Player_Stats`, `Games`, `Team_Stats`, `Team_Histories`.
- **`portland_fans_bronze`:** `picklers_fan_profile_bronze`, `picklers_game_info_bronze`, `picklers_ticket_sales_bronze`, `picklers_postgame_survey_bronze`, `picklers_historic_fan_attributes_bronze`.

## Live Production Endpoints
- **Frontend Cloud Run Web App:** `https://adk-data-agents-frontend-jdcwyjetjq-uc.a.run.app`
- **Router Agent (`adk-router-agent`):** `projects/439242279983/locations/us-central1/reasoningEngines/3532389461683863552`
- **NBA Stats Agent (`adk-nba-stats-agent`):** `projects/439242279983/locations/us-central1/reasoningEngines/7328923947557191680`
- **Fan Engagement Agent (`adk-fan-engagement-agent`):** `projects/439242279983/locations/us-central1/reasoningEngines/6797499191527473152`

## BFF Proxy & Agent Runtime API Protocol

The Express BFF proxy (`frontend/server.js`) uses Google OAuth2 Bearer token authentication to invoke Vertex AI Agent Runtime reasoning engines:

1. **Session Creation (`:query`):**
   - **Endpoint:** `POST {ROUTER_AGENT_ENDPOINT}:query`
   - **Payload:** `{"class_method": "async_create_session", "input": {"user_id": "web-user"}}`
   - **Response:** `{ "output": { "id": "<session_id>" } }`

2. **Streaming Execution (`:streamQuery`):**
   - **Endpoint:** `POST {ROUTER_AGENT_ENDPOINT}:streamQuery`
   - **Payload:** `{"class_method": "async_stream_query", "input": {"user_id": "web-user", "session_id": "<session_id>", "message": query}}`
   - **Response:** Newline-delimited JSON stream of event parts parsed for author attribution (`nba_stats_agent`, `fan_engagement_agent`, `router_agent`).
