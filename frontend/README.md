# ADK Data Agents — Frontend Web App & Express BFF Proxy

A modern dark-mode web application and Backend-for-Frontend (BFF) proxy built with React, Vite, Tailwind CSS v4, and Node.js Express. It connects to Google Vertex AI Agent Runtime (`reasoningEngines`) using Google OAuth2 Bearer tokens.

---

## Features

- **React SPA:** Interactive chat interface displaying natural-language agent responses, formatted SQL code cards (`SqlCodeBlock`), and structured data tables (`DataTable`).
- **Express BFF Proxy (`server.js`):**
  - Uses `google-auth-library` (`GoogleAuth`) to fetch IAM access tokens dynamically.
  - Manages Agent Runtime sessions via `POST :query` (`async_create_session`).
  - Streams queries via `POST :streamQuery` (`async_stream_query`).
  - Emits `Cache-Control: no-cache` headers to prevent stale asset caching on Cloud Run deployments.

---

## Environment Variables

- `ROUTER_AGENT_ENDPOINT`: The full URL to the deployed `adk-router-agent` Reasoning Engine on Vertex AI Agent Runtime (e.g. `https://us-central1-aiplatform.googleapis.com/v1/projects/firstargolisproject-338816/locations/us-central1/reasoningEngines/3532389461683863552`).
- `PORT`: Port number for the Express proxy (defaults to `8080`).

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Start production Express server
npm start
```

---

## Deployment (Cloud Run)

```bash
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud run deploy adk-data-agents-frontend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --service-account frontend-sa@firstargolisproject-338816.iam.gserviceaccount.com \
  --project firstargolisproject-338816 \
  --set-env-vars ROUTER_AGENT_ENDPOINT=https://us-central1-aiplatform.googleapis.com/v1/projects/firstargolisproject-338816/locations/us-central1/reasoningEngines/3532389461683863552
```
