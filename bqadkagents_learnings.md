# ADK Data Agents — Learnings & Architecture Patterns

This document captures key technical learnings, architectural gotchas, and implementation patterns from building and deploying the **ADK Data Agents** multi-agent platform using Google Agent Development Kit (ADK), Vertex AI Agent Runtime (Reasoning Engines), BigQuery, and a React + Express Cloud Run web application.

---

## 1. Model Standard & Regional Endpoint Rules

- **Model Selection:** Always use `gemini-3.5-flash` for agent definitions unless explicitly directed otherwise.
- **Global Location for Models:** All Gemini model endpoints must be configured to use the `global` region (`GOOGLE_CLOUD_LOCATION=global` in `.env` or SDK configuration). Regional Gemini model endpoints (e.g., `us-central1`) are discouraged and may be unavailable.
- **Compute Location:** Runtime resources (Cloud Run services, Vertex AI Reasoning Engine deployments) should remain in `us-central1` (or your target compute region).

---

## 2. BigQuery Integration & IAM Permissions

- **Exact Schema Casing:** BigQuery table names can be case-sensitive depending on SQL dialects and dataset settings (e.g., `Players` vs `players`, `Games` vs `games`). Prompt instructions and schema tooling must enforce exact casing.
- **Service Account Permissions:**
  - Agent service accounts executing queries require:
    1. `roles/bigquery.jobUser` (to run query jobs in the GCP project).
    2. `roles/bigquery.dataViewer` (granted on the specific dataset or tables, e.g., `NBA_stats`, `portland_fans_bronze`).
    3. `roles/aiplatform.user` (to invoke Vertex AI foundation models and Agent Runtime endpoints).
  - Frontend proxy service account (`frontend-sa`) only requires `roles/aiplatform.user` to invoke the Router Agent endpoint; it does **not** need direct BigQuery access.

---

## 3. Remote A2A Authentication on Vertex AI Agent Runtime

- **The Issue:** When a `RouterAgent` uses `RemoteA2aAgent` to delegate tasks to sub-agents hosted on Vertex AI Agent Runtime (`https://us-central1-aiplatform.googleapis.com/v1/projects/.../reasoningEngines/.../api/a2a/app/.well-known/agent-card.json`), fetching the sub-agent card fails with `HTTP 401 Unauthorized` if unauthenticated.
- **The Solution:** Attach a custom `httpx.AsyncClient` configured with Google OAuth2 Bearer token authentication in Python:

```python
import google.auth
import google.auth.transport.requests
import httpx

class GoogleAuth(httpx.Auth):
    def __init__(self):
        self.credentials, _ = google.auth.default()
        self.request = google.auth.transport.requests.Request()

    def auth_flow(self, request):
        self.credentials.refresh(self.request)
        request.headers["Authorization"] = f"Bearer {self.credentials.token}"
        yield request

# Attach to RemoteA2aAgent
nba_agent = RemoteA2aAgent(
    name="nba_stats_agent",
    agent_card_url=nba_agent_url,
    httpx_client=httpx.AsyncClient(auth=GoogleAuth(), timeout=60.0),
)
```

---

## 4. BFF Proxy & Agent Runtime API Protocol (`server.js`)

When invoking a Reasoning Engine (`adk-router-agent`) from a backend-for-frontend (BFF) proxy:

### A. Endpoint Syntax
- Base URL: `https://us-central1-aiplatform.googleapis.com/v1/projects/{PROJECT}/locations/us-central1/reasoningEngines/{ENGINE_ID}`
- Session Creation: `POST {baseUrl}:query`
- Event Streaming: `POST {baseUrl}:streamQuery`

### B. Session Lifecycle & `session_id` Requirement
- **Strict Requirement:** Agent Runtime's `:streamQuery` API strictly requires a valid numeric `session_id` (e.g., `"8648466749907271680"`). Passing client-side dummy strings (e.g. `'session-xyz-123'`) or omitting `session_id` causes Agent Runtime to throw:
  ```json
  {"error": {"code": 500, "message": "Execute reasoning engine failed. Output: Exception: session_id must be specified"}}
  ```
- **Proxy Pattern:**
  1. Inspect the incoming `sessionId`. If missing or starting with `'session-'`, invoke `async_create_session` via `:query`.
  2. Extract the numeric session ID (`sessData?.output?.id`).
  3. Pass the numeric session ID in `input.session_id` to `:streamQuery`.
  4. Return `sessionId` back to the client so subsequent turns reuse the same numeric ID.

```javascript
// Session Creation Payload
const sessRes = await fetch(`${baseUrl}:query`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    class_method: 'async_create_session',
    input: { user_id: 'web-user' }
  })
});

// Stream Query Payload
const streamRes = await fetch(`${baseUrl}:streamQuery`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    class_method: 'async_stream_query',
    input: {
      user_id: 'web-user',
      session_id: numericSessionId,
      message: query
    }
  })
});
```

---

## 5. Client State & Text Parsing

- **React State Persistence:** In `useChat.ts`, update local React state with `response.sessionId` so that multi-turn context is preserved across conversation turns.
- **Robust Text Extraction:** When splitting Markdown SQL blocks (````sql ... ````) or Markdown tables (`| ... |`) into specialized UI components (`SqlCodeBlock`, `DataTable`), ensure section headings (`### SQL Query Used:`, `### Results:`) are stripped cleanly. Always provide a fallback to `rawText` if text extraction yields an empty string.
- **Cache Invalidation:** Serve static assets and API routes on Cloud Run with `Cache-Control: no-cache, no-store, must-revalidate` to prevent stale browser bundle caching during rapid deployments.

---

## 6. Diagnostic Workflow Guidelines for AI Coding Agents

1. **First-Principles Scripting:** When troubleshooting web app / agent communication, write standalone Node.js or Python test scripts targeting backend endpoints directly rather than relying solely on browser UI inspection.
2. **Isolate Payload Variables:** Test API calls with and without optional fields (e.g. `session_id`) to identify hidden schema enforcement rules.
3. **Multi-Turn Verification:** Always test multi-turn query sequences programmatically to verify session persistence before claiming deployment success.
