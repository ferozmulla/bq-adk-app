# Prompt Change Log — ADK BigQuery Multi-Agent Platform

This document captures the detailed change log, comparative analysis, and technical rationale for each addition in [`revised_prompt_bq_adk_agent.md`](file:///Users/ferozmulla/Desktop/experimental-coder/BQ-ADK-Agents/BQ-ADK-Agent-Build/revised_prompt_bq_adk_agent.md).

---

## 📋 Change Summary Matrix

| Section / Concern | Original Gap / Initial Assumption | Revised Addition | Technical Rationale |
| :--- | :--- | :--- | :--- |
| **Model Region** | Ambiguous or regional model endpoint configuration (`us-central1`). | Explicitly mandate `gemini-3.5-flash` with `GOOGLE_CLOUD_LOCATION=global`. | Gemini model generation endpoints are standardized globally; regional model endpoints for Gemini models are discouraged and may be unavailable. |
| **Remote A2A Auth** | `RemoteA2aAgent` assumed unauthenticated HTTP requests to `.well-known/agent-card.json`. | Mandate attaching `httpx.AsyncClient(auth=GoogleAuth(), timeout=60.0)` in Python. | Vertex AI Reasoning Engines host Agent Cards behind IAM authentication. Unauthenticated card fetches fail with `HTTP 401 Unauthorized`. |
| **BigQuery Table Casing** | SQL prompt generated generic lowercase table names (`players`, `games`). | Mandate explicit schema casing inspection (`Players`, `Games`) in system prompts. | BigQuery table references are case-sensitive depending on SQL dialect settings (`Table NBA_stats.players not found`). |
| **BigQuery IAM Security** | Service accounts assumed global BigQuery access or lacked dataset grants. | Specify explicit dataset-level `roles/bigquery.dataViewer` permissions for agent SAs. | Adheres to least-privilege security while preventing `403 Access Denied` errors during job execution. |
| **BFF Proxy Protocol** | Express proxy used ad-hoc POST JSON payloads to agent endpoints. | Formally define 2-step protocol: `:query` (`async_create_session`) followed by `:streamQuery` (`async_stream_query`). | Agent Runtime reasoning engines require exact ADK JSON wrapper schemas for session creation and event streaming. |
| **Numeric Session ID** | Frontend sent dummy client string (`'session-xyz'`) directly to `:streamQuery`. | Mandate proxy session creation and return of numeric `sessionId` (`output.id`). | Agent Runtime strictly enforces a numeric session ID; non-numeric strings cause `500 Internal Error: Exception: session_id must be specified`. |
| **React Client State** | `useChat.ts` ignored `response.sessionId` and retained initial client string. | Mandate React state update `setSessionId(response.sessionId)` in `useChat.ts`. | Prevents session dropping and ensures context persistence across multi-turn user conversations. |
| **Text Parsing Fallback** | Regex split stripped Markdown code/tables, leaving empty strings or orphaned headers. | Mandate header stripping regexes (`### SQL Query Used:`) and `rawText` fallback. | Prevents frontend from rendering `Received empty response from agent.` when raw text is present. |
| **Browser Asset Cache** | Cloud Run served cached static JS bundles across code updates. | Mandate `Cache-Control: no-cache, no-store, must-revalidate` middleware in `server.js`. | Prevents browsers from running stale JavaScript code after new container revisions are deployed. |

---

## 🔍 In-Depth Technical Rationale for Key Additions

### 1. Remote A2A Authentication Specification
- **The Problem:** In initial deployments, `router-agent` threw:
  ```text
  Failed to resolve AgentCard from URL https://us-central1-aiplatform.googleapis.com/...: Client error '401 Unauthorized'
  ```
- **The Rationale:** Vertex AI Reasoning Engines expose A2A Agent Cards behind GCP IAM authentication. In the revised prompt, providing the exact `httpx.Auth` subclass (`GoogleAuth`) prevents trial-and-error debugging during multi-agent setup.

### 2. Strict Session Initialization Protocol
- **The Problem:** When testing from the web application, queries initially returned `Received empty response from agent.`, and Agent Runtime logs showed:
  ```json
  {"error": {"code": 500, "message": "Execute reasoning engine failed. Output: Exception: session_id must be specified"}}
  ```
- **The Rationale:** Agent Runtime cannot execute `:streamQuery` without an established session. Specifying both the `:query` (`async_create_session`) call and the mandatory numeric session ID check in the revised prompt eliminates backend runtime failures.

### 3. BigQuery IAM & Schema Precision
- **The Problem:** Queries failed with `403 Access Denied: Table NBA_stats.players` because table name casing was lowercase (`players` vs `Players`) and service accounts lacked dataset-level `dataViewer` permissions.
- **The Rationale:** Specifying dataset grants (`roles/bigquery.dataViewer` on specific datasets) alongside casing enforcement guarantees that generated SQL is valid and executable under least-privilege security.

### 4. Client State & Cache Control
- **The Problem:** Even after backend fixes, browser tabs served cached static assets from previous builds, rendering empty text bubbles.
- **The Rationale:** Adding explicit cache invalidation headers in Express (`server.js`) and state persistence rules in React (`useChat.ts`) ensures end-to-end reliability from first prompt execution.
