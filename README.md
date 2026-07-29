# ADK Data Agents — Conversational Analytics Platform

A multi-agent conversational AI system built with Google's **Agent Development Kit (ADK)** and **BigQuery**, enabling technical stakeholders to ask natural-language questions and receive data-backed answers, formatted SQL queries, and tabular results.

---

## Architecture Overview

- **Router Agent (`agents/router-agent`)**: Orchestrator entrypoint using `gemini-3.5-flash` (`global` region) that classifies user questions and delegates them via Remote A2A protocol with `GoogleAuth` Bearer token authentication.
- **NBA Stats Agent (`agents/nba-stats-agent`)**: Translates NBA basketball statistics questions into BigQuery SQL against `firstargolisproject-338816.NBA_stats`.
- **Fan Engagement Agent (`agents/fan-engagement-agent`)**: Translates fan demographics and ticketing questions into BigQuery SQL against `firstargolisproject-338816.portland_fans_bronze`.
- **React Chat UI + Express BFF Proxy (`frontend/`)**: Modern dark-mode web interface built with React, Vite, Tailwind CSS v4, and Node.js Express proxy communicating with Vertex AI Agent Runtime via `:query` (`async_create_session`) and `:streamQuery` (`async_stream_query`).

---

## Security & IAM Model

- **Router Agent SA (`router-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com`):** Granted `roles/aiplatform.user`. Zero BigQuery dataset access.
- **NBA Stats Agent SA (`nba-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com`):** Granted `roles/bigquery.jobUser`, `roles/aiplatform.user`, and `roles/bigquery.dataViewer` on `firstargolisproject-338816:NBA_stats`.
- **Fan Engagement Agent SA (`fan-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com`):** Granted `roles/bigquery.jobUser`, `roles/aiplatform.user`, and `roles/bigquery.dataViewer` on `firstargolisproject-338816:portland_fans_bronze`.
- **Frontend SA (`frontend-sa@firstargolisproject-338816.iam.gserviceaccount.com`):** Granted `roles/aiplatform.user` and `roles/secretmanager.secretAccessor`. Zero BigQuery dataset access.

---

## Live Deployed Resources (`us-central1`)

- **Frontend Cloud Run App:** `https://adk-data-agents-frontend-439242279983.us-central1.run.app`
- **Router Agent Engine:** `projects/439242279983/locations/us-central1/reasoningEngines/3532389461683863552`
- **NBA Stats Agent Engine:** `projects/439242279983/locations/us-central1/reasoningEngines/7328923947557191680`
- **Fan Engagement Agent Engine:** `projects/439242279983/locations/us-central1/reasoningEngines/6797499191527473152`

---

## Project Structure

```
BQ-ADK-Agent-Build/
├── bqadkagents_learnings.md     # Architecture patterns & Gotchas reference
├── design-doc.md
├── implementation-plan.md
├── cloudbuild.yaml
├── .env.example
├── .gitignore
│
├── infra/
│   ├── setup-gcp.sh
│   ├── iam-setup.sh
│   ├── secret-manager-setup.sh
│   └── monitoring-setup.sh
│
├── agents/
│   ├── nba-stats-agent/        # NBA statistics BigQuery agent
│   ├── fan-engagement-agent/   # Portland Picklers fan analytics agent
│   └── router-agent/           # Multi-agent Remote A2A orchestrator
│
├── frontend/
│   ├── src/
│   │   ├── components/        # React UI components (Chat, SqlCodeBlock, DataTable)
│   │   ├── hooks/             # useChat state management
│   │   ├── lib/               # API & text parsing utilities
│   │   ├── App.tsx
│   │   └── index.css
│   ├── server.js              # BFF Express proxy to Agent Runtime
│   ├── Dockerfile
│   └── package.json
│
└── docs/
    ├── architecture.md        # System architecture & sequence diagrams
    ├── bqadkagents_learnings.md
    └── demo-script.md
```

---

## Local Development Quickstart

### Prerequisites
- Python 3.11+
- Node.js 20+
- `agents-cli` (`uv tool install google-agents-cli`)
- `gcloud` authenticated (`gcloud auth application-default login`)

### Running the Agents Locally
```bash
# Test NBA Stats Agent
cd agents/nba-stats-agent
agents-cli run "Who are the top 5 highest scoring players of all time in NBA history?"

# Test Fan Engagement Agent
cd agents/fan-engagement-agent
agents-cli run "How many season ticket holders do the Portland Picklers have?"

# Test Router Agent
cd agents/router-agent
agents-cli run "Which NBA team had the most home wins in 2023?"
```

### Running the Frontend UI & Express Proxy
```bash
cd frontend
npm install
npm run build
npm start
```
Open `http://localhost:8080` in your browser.
