# Revised System Prompt — ADK BigQuery Multi-Agent Platform

*Use this revised prompt when instructing an AI Agentic Coding assistant to build a multi-agent BigQuery analytics platform using Google Agent Development Kit (ADK), Vertex AI Agent Runtime (Reasoning Engines), and a Cloud Run React/Express web application.*

---

## 🚀 Prompt Instructions

```markdown
Build a multi-agent conversational AI system using Google's Agent Development Kit (ADK) Python SDK and BigQuery. The application must feature a React + Express web interface deployed on Cloud Run that translates natural-language questions into BigQuery SQL, executes queries securely, and presents data-backed answers, formatted SQL code cards, and tabular results.

### 1. Architecture & Multi-Agent Design
- **Router Agent (`agents/router-agent`)**: Entrypoint orchestrator deployed to Vertex AI Reasoning Engine (`us-central1`). Classifies incoming queries and delegates to specialized sub-agents using the Remote A2A (Agent-to-Agent) protocol.
- **NBA Stats Agent (`agents/nba-stats-agent`)**: Translates NBA stats questions into BigQuery SQL against dataset `firstargolisproject-338816.NBA_stats` (`Players`, `Player_Stats`, `Games`, `Team_Stats`, `Team_Histories`).
- **Fan Engagement Agent (`agents/fan-engagement-agent`)**: Translates fan analytics questions into BigQuery SQL against dataset `firstargolisproject-338816.portland_fans_bronze` (`picklers_fan_profile_bronze`, `picklers_ticket_sales_bronze`, etc.).
- **React + Express Web App (`frontend/`)**: Modern dark-mode web interface built with React, Vite, Tailwind CSS v4, and an Express Backend-for-Frontend (BFF) proxy (`server.js`).

### 2. Model Standard & Regional Endpoint Rules
- **Model Standard**: Use `gemini-3.5-flash` across all 3 agent definitions (`app/agent.py`).
- **Global Endpoint Resolution**: Configure all Gemini model endpoints to use `GOOGLE_CLOUD_LOCATION=global` (in `.env` and runtime environments). Regional endpoints (e.g. `us-central1`) for Gemini model generation must NOT be used.
- **Compute Location**: Cloud Run frontend services and Vertex AI Reasoning Engine compute instances must remain deployed in `us-central1`.

### 3. Remote A2A Authentication Specification
- When the Router Agent initializes `RemoteA2aAgent` to fetch remote sub-agent cards (`.well-known/agent-card.json`) on Vertex AI Agent Runtime (`https://us-central1-aiplatform.googleapis.com/...`), you MUST configure `httpx.AsyncClient` with a custom `GoogleAuth` class to inject Google OAuth2 Bearer tokens into the `Authorization` header:
  ```python
  import google.auth, google.auth.transport.requests, httpx

  class GoogleAuth(httpx.Auth):
      def __init__(self):
          self.credentials, _ = google.auth.default()
          self.request = google.auth.transport.requests.Request()
      def auth_flow(self, request):
          self.credentials.refresh(self.request)
          request.headers["Authorization"] = f"Bearer {self.credentials.token}"
          yield request

  nba_agent = RemoteA2aAgent(
      name="nba_stats_agent",
      agent_card_url=nba_agent_url,
      httpx_client=httpx.AsyncClient(auth=GoogleAuth(), timeout=60.0),
  )
  ```

### 4. BigQuery Schema Casing & IAM Security
- **Exact Schema Casing**: Agents MUST inspect exact table and column casing (e.g., `Players` vs `players`, `Games` vs `games`) in BigQuery schema metadata. Instruct system prompts to strictly preserve exact casing.
- **Least-Privilege IAM Roles**:
  - `router-agent-sa`: `roles/aiplatform.user` (Zero BigQuery dataset access).
  - `nba-agent-sa`: `roles/bigquery.jobUser`, `roles/aiplatform.user`, `roles/bigquery.dataViewer` on `NBA_stats`.
  - `fan-agent-sa`: `roles/bigquery.jobUser`, `roles/aiplatform.user`, `roles/bigquery.dataViewer` on `portland_fans_bronze`.
  - `frontend-sa`: `roles/aiplatform.user` and `roles/secretmanager.secretAccessor` (Zero BigQuery dataset access).

### 5. BFF Proxy (`server.js`) & Agent Runtime API Protocol
- The Express proxy (`frontend/server.js`) must invoke Vertex AI Agent Runtime via two distinct endpoints using `google-auth-library` Bearer tokens:
  1. **Session Creation (`POST :query`)**: Call `{baseUrl}:query` with `{"class_method": "async_create_session", "input": {"user_id": "web-user"}}` to obtain a numeric session ID (`output.id`).
  2. **Stream Execution (`POST :streamQuery`)**: Call `{baseUrl}:streamQuery` with `{"class_method": "async_stream_query", "input": {"user_id": "web-user", "session_id": "<numeric_session_id>", "message": query}}`.
- **Strict Session Enforcement**: If incoming client `sessionId` is missing or starts with `'session-'`, `server.js` MUST call `async_create_session` first and return the numeric `sessionId` back to the React client.
- **Client React State**: `useChat.ts` must update `sessionId` state with `response.sessionId` so that multi-turn context persists.

### 6. Client Parsing & Cache Invalidation
- **Markdown Text Parsing**: In `frontend/src/lib/utils.ts`, when stripping Markdown SQL blocks (````sql ... ````) or table grids (`| ... |`), ensure section headings (`### SQL Query Used:`, `### Results:`) are removed cleanly. Default `displayText` to `rawText` if extraction yields an empty string.
- **HTTP Cache Control**: Add `Cache-Control: no-cache, no-store, must-revalidate` headers in `server.js` to ensure Cloud Run clients fetch new JavaScript bundles on revision updates.
```
