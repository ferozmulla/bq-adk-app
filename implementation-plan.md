# ADK Data Agents — Implementation Plan

| Field           | Value                         |
|-----------------|-------------------------------|
| **Document**    | Implementation Plan           |
| **Product**     | ADK Data Agents               |
| **Version**     | 1.0                           |
| **Status**      | Draft                         |
| **Date**        | 2026-07-28                    |
| **Companion**   | [design-doc.md](file:///Users/ferozmulla/Desktop/experimental-coder/BQ-ADK-Agents/BQ-ADK-Agent-Design/design-doc.md) |

---

## 1. High-Level Task Breakdown

| Phase | Name | Complexity | Description | Depends On |
|-------|------|-----------|-------------|------------|
| **P0** | GCP Project Setup & Validation | **M** | Enable APIs, create service accounts, validate BigQuery dataset access, configure Secret Manager. | — |
| **P1** | Agent Backend — Scaffold & Structure | **S** | Scaffold three ADK agent projects using `agents-cli`, establish shared conventions. | P0 |
| **P2** | Agent Backend — NBA Stats Agent | **M** | Implement the NBA Stats Specialized Agent with BigQueryToolset, system prompt, and error handling. | P1 |
| **P3** | Agent Backend — Fan Engagement Agent | **M** | Implement the Portland Picklers Fan Engagement Agent with BigQueryToolset, system prompt, and error handling. | P1 |
| **P4** | Agent Backend — Router Agent | **L** | Implement the Router Agent with LLM delegation to the two specialized agents (via Remote A2A), scope validation, cross-dataset rejection, and out-of-scope refusal. | P2, P3 |
| **P5** | Agent Evaluation | **M** | Create eval datasets and run `agents-cli eval` for all three agents. Iterate until quality thresholds are met. | P4 |
| **P6** | Agent Deployment to Agent Runtime | **M** | Deploy all three agents to separate Agent Runtime instances. Validate session management and inter-agent communication. | P5 |
| **P7** | Frontend — React Chat UI | **L** | Build the React + Shadcn/ui + Tailwind v4 chat application with dark mode, animations, SQL rendering, and table rendering. | P0 |
| **P8** | Frontend ↔ Agent Integration | **M** | Connect the React SPA to the Router Agent's Agent Runtime endpoint. Handle auth, sessions, errors. Resolve OQ2 (CORS / BFF proxy). | P6, P7 |
| **P9** | CI/CD Pipeline | **M** | Set up Cloud Build pipeline for the frontend. Set up `agents-cli` deploy for agents. | P6, P8 |
| **P10** | Observability & Monitoring | **S** | Configure Cloud Logging, Cloud Trace, and Cloud Monitoring alerts. | P8 |
| **P11** | Agent Registry & Publication | **S** | Register all three agents in Agent Registry via `agents-cli publish gemini-enterprise`. | P6 |
| **P12** | Integration Testing & Demo Prep | **M** | End-to-end integration testing, documentation, demo script, dry run. | P8, P9, P10 |

---

## 2. Directory / Project Structure

Each agent is a separate ADK project deployed to its own Agent Runtime instance. The frontend is a separate React project. All are co-located in a monorepo.

```
adk-data-agents/
├── README.md
├── .gitignore
├── .env.example                          # Non-secret env var template
│
├── agents/
│   ├── nba-stats-agent/                  # ADK project (scaffolded via agents-cli)
│   │   ├── app/
│   │   │   ├── __init__.py
│   │   │   ├── agent.py                  # root_agent definition
│   │   │   ├── tools.py                  # Custom tool functions (if any)
│   │   │   ├── prompts.py                # System prompt text constants
│   │   │   └── .env                      # Local dev env vars
│   │   ├── tests/
│   │   │   ├── eval/
│   │   │   │   ├── eval_config.yaml
│   │   │   │   └── datasets/
│   │   │   │       └── nba_eval.json
│   │   │   ├── unit/
│   │   │   │   └── test_prompts.py
│   │   │   └── integration/
│   │   │       └── test_nba_agent.py
│   │   ├── deployment/
│   │   │   └── terraform/
│   │   ├── Dockerfile
│   │   ├── Makefile
│   │   ├── pyproject.toml
│   │   └── agents-cli-manifest.yaml
│   │
│   ├── fan-engagement-agent/             # ADK project (scaffolded via agents-cli)
│   │   ├── app/
│   │   │   ├── __init__.py
│   │   │   ├── agent.py
│   │   │   ├── tools.py
│   │   │   ├── prompts.py
│   │   │   └── .env
│   │   ├── tests/
│   │   │   ├── eval/
│   │   │   │   ├── eval_config.yaml
│   │   │   │   └── datasets/
│   │   │   │       └── fan_eval.json
│   │   │   ├── unit/
│   │   │   │   └── test_prompts.py
│   │   │   └── integration/
│   │   │       └── test_fan_agent.py
│   │   ├── deployment/
│   │   │   └── terraform/
│   │   ├── Dockerfile
│   │   ├── Makefile
│   │   ├── pyproject.toml
│   │   └── agents-cli-manifest.yaml
│   │
│   └── router-agent/                     # ADK project (scaffolded via agents-cli)
│       ├── app/
│       │   ├── __init__.py
│       │   ├── agent.py                  # root_agent with RemoteA2aAgent sub-agents
│       │   ├── prompts.py                # Router system prompt
│       │   └── .env
│       ├── tests/
│       │   ├── eval/
│       │   │   ├── eval_config.yaml
│       │   │   └── datasets/
│       │   │       └── router_eval.json
│       │   ├── unit/
│       │   │   └── test_routing.py
│       │   └── integration/
│       │       └── test_router_agent.py
│       ├── deployment/
│       │   └── terraform/
│       ├── Dockerfile
│       ├── Makefile
│       ├── pyproject.toml
│       └── agents-cli-manifest.yaml
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css                     # Tailwind v4 + design tokens
│   │   ├── lib/
│   │   │   ├── api.ts                    # Agent Runtime API client
│   │   │   ├── types.ts                  # TypeScript interfaces
│   │   │   └── utils.ts                  # Utility functions
│   │   ├── components/
│   │   │   ├── ui/                       # Shadcn/ui components
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── MessageThread.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── UserMessage.tsx
│   │   │   ├── AgentMessage.tsx
│   │   │   ├── SqlCodeBlock.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   ├── NewChatButton.tsx
│   │   │   └── Header.tsx
│   │   └── hooks/
│   │       ├── useChat.ts                # Chat state management hook
│   │       └── useAgentRuntime.ts        # Agent Runtime API hook
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf                        # Nginx config for serving SPA
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.ts
│
├── infra/
│   ├── setup-gcp.sh                      # GCP provisioning script
│   ├── iam-setup.sh                      # IAM roles and service accounts
│   └── secret-manager-setup.sh           # Secret creation script
│
├── cloudbuild.yaml                       # Cloud Build pipeline (frontend)
└── docs/
    ├── demo-script.md
    └── architecture.md
```

> **Pattern adopted from sample repo:** The `app/agent.py` file pattern with `root_agent` as the module-level entry point, and `BigQueryToolset` / `BigQueryCredentialsConfig` usage, directly mirrors the sample `agent.py`.

> **Pattern from `google-agents-cli-scaffold`:** Each agent project follows the standard `agents-cli` layout with `app/`, `tests/eval/`, `tests/unit/`, `deployment/`, `Dockerfile`, `pyproject.toml`, and `agents-cli-manifest.yaml`.

---

## 3. Data Model & Schema Details

### 3.1 NBA Stats Dataset (`firstargolisproject-338816.NBA_stats`)

#### `Players` — 6,533 rows

| Column | Type | Description |
|--------|------|-------------|
| `personId` | INTEGER | PK. Unique player identifier. |
| `firstName` | STRING | Player first name. |
| `lastName` | STRING | Player last name. |
| `birthdate` | DATE | Date of birth. |
| `lastAttended` | STRING | Last school/university attended. |
| `country` | STRING | Country of origin. |
| `height` | FLOAT | Player height. |
| `bodyWeight` | FLOAT | Player weight. |
| `guard` | BOOLEAN | Plays guard position. |
| `forward` | BOOLEAN | Plays forward position. |
| `center` | BOOLEAN | Plays center position. |
| `draftYear` | FLOAT | Year drafted. |
| `draftRound` | FLOAT | Round drafted. |
| `draftNumber` | FLOAT | Draft pick number. |

#### `Player_Stats` — 1,627,438 rows

| Column | Type | Description |
|--------|------|-------------|
| `firstName`, `lastName` | STRING | Player name. |
| `personId` | INTEGER | FK → Players. |
| `gameId` | INTEGER | FK → Games. |
| `gameDate` | TIMESTAMP | Game date/time. |
| `playerteamCity`, `playerteamName` | STRING | Player's team. |
| `opponentteamCity`, `opponentteamName` | STRING | Opposing team. |
| `gameType` | STRING | Regular season, playoffs, etc. |
| `win`, `home` | INTEGER | Win/loss and home/away indicators. |
| `points`, `assists`, `blocks`, `steals` | FLOAT | Core stat metrics. |
| `fieldGoalsMade/Attempted/Percentage` | FLOAT | Field goal stats. |
| `threePointersMade/Attempted/Percentage` | FLOAT | Three-point stats. |
| `freeThrowsMade/Attempted/Percentage` | FLOAT | Free throw stats. |
| `reboundsDefensive/Offensive/Total` | FLOAT | Rebound stats. |
| `foulsPersonal`, `turnovers`, `plusMinusPoints` | FLOAT | Other game stats. |
| `numMinutes` | FLOAT | Minutes played. |

#### `Games` — 71,879 rows

| Column | Type | Description |
|--------|------|-------------|
| `gameId` | INTEGER | PK. Unique game identifier. |
| `gameDate` | STRING | Date/time of game. |
| `gameSeason` | STRING | Season identifier. |
| `hometeamCity/Name/Id` | STRING/INTEGER | Home team details. |
| `awayteamCity/Name/Id` | STRING/INTEGER | Away team details. |
| `homeScore`, `awayScore` | INTEGER | Final scores. |
| `winner` | INTEGER | Winning team ID. |
| `gameType` | STRING | Game type (regular, playoffs, preseason). |
| `attendance` | FLOAT | Game attendance. |
| `arenaId` | INTEGER | Arena identifier. |

#### `Team_Stats` — 143,758 rows

| Column | Type | Description |
|--------|------|-------------|
| `gameId` | INTEGER | FK → Games. |
| `gameDate` | TIMESTAMP | Game date. |
| `teamCity/Name/Id` | STRING/INTEGER | Team identity. |
| `opponentTeamCity/Name/Id` | STRING/INTEGER | Opponent identity. |
| `home`, `win` | INTEGER | Home/away and win/loss indicators. |
| `teamScore`, `opponentScore` | INTEGER | Final scores. |
| All shooting stats | FLOAT | FG, 3PT, FT (made/attempted/percentage). |
| All rebounding stats | FLOAT | Defensive, offensive, total. |
| `q1Points` through `q4Points` | FLOAT | Per-quarter scoring. |
| `benchPoints`, `biggestLead`, `biggestScoringRun` | FLOAT | Advanced metrics. |
| `seasonWins`, `seasonLosses` | FLOAT | Running season record. |
| `coachId` | STRING | Coach identifier. |

#### `Team_Histories` — 140 rows

| Column | Type | Description |
|--------|------|-------------|
| `teamId` | INTEGER | PK. Team identifier. |
| `teamCity`, `teamName`, `teamAbbrev` | STRING | Team identity. |
| `seasonFounded`, `seasonActiveTill` | INTEGER | Activity span. |
| `league` | STRING | League affiliation. |

**Key relationships:** `Player_Stats.personId` → `Players.personId`, `Player_Stats.gameId` → `Games.gameId`, `Team_Stats.gameId` → `Games.gameId`, `Team_Stats.teamId` → `Team_Histories.teamId`.

---

### 3.2 Portland Picklers Fan Engagement Dataset (`firstargolisproject-338816.portland_fans_bronze`)

#### `picklers_fan_profile_bronze` — 2,000 rows

| Column | Type | Description |
|--------|------|-------------|
| `fan_id` | STRING | PK. Unique fan identifier. |
| `fan_name` | STRING | Fan name. |
| `fan_email` | STRING | Fan email (join key to other tables). |
| `zip_code` | STRING | Fan zip code. |
| `first_game_date` | DATETIME | Date of first game attended. |
| `is_season_ticket_holder` | BOOLEAN | Season ticket holder status. |

#### `picklers_game_info_bronze` — 162 rows

| Column | Type | Description |
|--------|------|-------------|
| `game_id` | STRING | PK. Game identifier. |
| `game_date` | DATETIME | Game date. |
| `opponent` | STRING | Opposing team name. |
| `is_weekend_game` | BOOLEAN | Weekend game flag. |
| `start_time` | TIMESTAMP | Game start time. |
| `did_home_team_win` | BOOLEAN | Home team won. |

#### `picklers_ticket_sales_bronze` — 35,614 rows

| Column | Type | Description |
|--------|------|-------------|
| `ticket_id` | STRING | PK. Ticket identifier. |
| `fan_email` | STRING | FK → fan_profile (via email). |
| `game_id` | STRING | FK → game_info. |
| `game_date` | DATETIME | Game date. |
| `seat_section` | STRING | Seat section. |
| `ticket_price` | FLOAT | Ticket price. |
| `purchase_time` | TIMESTAMP | When ticket was purchased. |

#### `picklers_postgame_survey_bronze` — 22,419 rows

| Column | Type | Description |
|--------|------|-------------|
| `survey_id` | STRING | PK. Survey response identifier. |
| `fan_email` | STRING | FK → fan_profile (via email). |
| `game_id` | STRING | FK → game_info. |
| `question` | STRING | Survey question text. |
| `answer` | STRING | Fan's response (numerical rating stored as STRING). |

#### `picklers_historic_fan_attributes_bronze` — 2,000 rows

| Column | Type | Description |
|--------|------|-------------|
| `fan_id` | STRING | FK → fan_profile. |
| `fan_email` | STRING | FK → fan_profile (via email). |
| `total_spend_2_seasons` | FLOAT | Total spending over two seasons. |
| `total_games_attended` | INTEGER | Number of games attended. |
| `avg_ticket_price` | FLOAT | Average ticket price. |
| `weekend_game_ratio` | FLOAT | Ratio of weekend games attended. |
| `distinct_opponents_seen` | INTEGER | Unique opponents seen. |
| `avg_overall_satisfaction` | FLOAT | Overall satisfaction score. |
| `avg_food_satisfaction` | FLOAT | Food satisfaction score. |
| `avg_parking_satisfaction` | FLOAT | Parking satisfaction score. |

**Key relationships:** `ticket_sales.fan_email` → `fan_profile.fan_email`, `ticket_sales.game_id` → `game_info.game_id`, `postgame_survey.fan_email` → `fan_profile.fan_email`, `postgame_survey.game_id` → `game_info.game_id`, `historic_fan_attributes.fan_id` → `fan_profile.fan_id`.

---

## 4. API / Interface Contracts

### 4.1 Agent Runtime API (Frontend → Router Agent)

The React SPA communicates with the Router Agent via the Gemini Enterprise Agent Runtime API.

**Create Session:**
```
POST https://{AGENT_RUNTIME_ENDPOINT}/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{ENGINE_ID}/sessions
```
Response: `{ "name": "projects/.../sessions/{SESSION_ID}", ... }`

**Send Message:**
```
POST https://{AGENT_RUNTIME_ENDPOINT}/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{ENGINE_ID}/sessions/{SESSION_ID}:streamQuery
Content-Type: application/json

{
  "query": { "text": "Which team had the best home record in 2023?" }
}
```

Response (simplified):
```json
{
  "answer": {
    "text": "The Boston Celtics had the best home record...",
    "metadata": {
      "sql_query": "SELECT teamName, COUNT(*) as wins FROM ...",
      "tabular_data": [["Team", "Wins"], ["Celtics", "35"], ...],
      "agent_name": "nba_stats_agent"
    }
  }
}
```

> **Note:** The exact API shape depends on Agent Runtime's current API surface. The frontend `api.ts` client will abstract this into a clean TypeScript interface. If CORS is not supported, a thin Cloud Run proxy will be added (see OQ2 resolution in Phase P8).

### 4.2 Inter-Agent Communication (Router → Specialized Agents)

Each specialized agent exposes an A2A endpoint via Agent Runtime. The Router Agent uses `RemoteA2aAgent` to communicate:

```python
from google.adk.agents.remote_a2a_agent import RemoteA2aAgent

nba_agent = RemoteA2aAgent(
    name="nba_stats_agent",
    description="Answers questions about NBA basketball statistics...",
    agent_card=f"{NBA_AGENT_RUNTIME_URL}/.well-known/agent.json",
)
```

### 4.3 Frontend TypeScript Interfaces

```typescript
// lib/types.ts
interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  sqlQuery?: string;
  tabularData?: string[][];
  timestamp: Date;
  isError?: boolean;
}

interface AgentResponse {
  text: string;
  sqlQuery?: string;
  tabularData?: string[][];
  agentName?: string;
}

interface ChatSession {
  sessionId: string;
  messages: ChatMessage[];
}
```

---

## 5. GCP Provisioning Steps

**GCP Project:** `firstargolisproject-338816`

### 5.1 APIs to Enable

```bash
gcloud services enable \
  aiplatform.googleapis.com \
  bigquery.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  cloudtrace.googleapis.com \
  --project=firstargolisproject-338816
```

### 5.2 Service Accounts

| Service Account | Purpose | IAM Roles |
|----------------|---------|-----------|
| `nba-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com` | NBA Stats Agent runtime identity | `roles/bigquery.dataViewer` (on `NBA_stats` dataset), `roles/bigquery.jobUser`, `roles/aiplatform.user` |
| `fan-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com` | Fan Engagement Agent runtime identity | `roles/bigquery.dataViewer` (on `portland_fans_bronze` dataset), `roles/bigquery.jobUser`, `roles/aiplatform.user` |
| `router-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com` | Router Agent runtime identity | `roles/aiplatform.user` (no BigQuery access — only routes) |
| `frontend-sa@firstargolisproject-338816.iam.gserviceaccount.com` | Cloud Run frontend identity | `roles/secretmanager.secretAccessor` |
| `cloudbuild-sa@firstargolisproject-338816.iam.gserviceaccount.com` | CI/CD pipeline identity | `roles/run.developer`, `roles/artifactregistry.writer`, `roles/iam.serviceAccountUser` |

> **Key consideration honored:** Each agent has its own service account following least-privilege. The NBA agent can only read `NBA_stats`, the fan agent can only read `portland_fans_bronze`, and the router has no BigQuery access at all.

### 5.3 Artifact Registry Repository

```bash
gcloud artifacts repositories create adk-data-agents \
  --repository-format=docker \
  --location=us-central1 \
  --project=firstargolisproject-338816
```

### 5.4 Secret Manager Secrets

| Secret Name | Contents |
|-------------|----------|
| `router-agent-endpoint` | Router Agent's Agent Runtime endpoint URL |
| `nba-agent-endpoint` | NBA Agent's Agent Runtime endpoint URL |
| `fan-agent-endpoint` | Fan Agent's Agent Runtime endpoint URL |
| `gcp-project-id` | `firstargolisproject-338816` (convenience) |

---

## 6. Security Implementation Details

### 6.1 Authentication Flow (MVP)

- **No user authentication.** The app is publicly accessible for demo purposes.
- **Agent Runtime API auth:** The frontend authenticates to Agent Runtime using an API key or OAuth token stored in Secret Manager. The exact mechanism depends on OQ3 resolution.
- **Service-to-service auth:** Each agent's service account authenticates to BigQuery via Workload Identity (no key files).

### 6.2 Secrets Handling

- All secrets stored in Google Cloud Secret Manager.
- Injected into Cloud Run as environment variables sourced from Secret Manager.
- Injected into Agent Runtime via `agents-cli deploy --secrets` flags.
- No secrets in source code, container images, or `.env` files committed to Git.

### 6.3 Least-Privilege Setup

- Each agent has a dedicated service account with only the permissions it needs.
- BigQuery access is dataset-scoped (`roles/bigquery.dataViewer` on specific datasets, not project-wide).
- The frontend service account has no BigQuery access.
- All BigQuery access is read-only (`SELECT` only). Agent prompts explicitly prohibit DDL/DML.

### 6.4 Input Validation

- Agent system prompts include explicit instructions: **only generate `SELECT` queries; never `CREATE`, `DROP`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`**.
- React frontend uses JSX escaping by default. Any `dangerouslySetInnerHTML` (for SQL rendering) uses a sanitization library (DOMPurify).
- Agent outputs are parsed and rendered through typed components, not raw HTML injection.

---

## 7. Testing Strategy

### 7.1 Agent Testing

| Level | Tool | What It Validates |
|-------|------|-------------------|
| **Eval (behavioral)** | `agents-cli eval run` | Agent behavior: SQL correctness, routing accuracy, refusal quality. LLM-as-judge scoring. This is the primary quality gate. |
| **Smoke test** | `agents-cli run "prompt"` | Quick one-off check during development. |
| **Unit test** | `uv run pytest tests/unit/` | Code correctness: prompt constants, utility functions, config loading. Does NOT test LLM output. |
| **Integration test** | `uv run pytest tests/integration/` | End-to-end: question → SQL → BigQuery result → answer. Validates BigQuery connectivity and toolset configuration. |

> **Skill applied: `test-driven-development`** — Unit tests for prompt construction and configuration utilities follow TDD (write test first, watch fail, implement). Behavioral testing uses eval, not pytest, per `google-agents-cli-workflow` guidance.

> **Skill applied: `google-agents-cli-eval`** — Eval datasets follow the schema specified by the eval skill. Each agent has its own `eval_config.yaml` and `datasets/` directory.

### 7.2 Frontend Testing

| Level | Tool | What It Validates |
|-------|------|-------------------|
| **Unit test** | Vitest | Component rendering, hook logic, API client functions. |
| **E2E test** | Manual | Full flow in deployed environment during Sprint 4 demo dry run. |

### 7.3 Eval Dataset Sizing

| Agent | Dataset Size | Content |
|-------|-------------|---------|
| NBA Stats | 20–30 questions | Mix of simple lookups, aggregations, multi-table joins, temporal filters, edge cases. |
| Fan Engagement | 20–30 questions | Fan demographics, ticket analysis, survey aggregations, spending patterns. |
| Router | 30–40 questions | 10 NBA, 10 fan engagement, 10 out-of-scope, 10 cross-dataset rejection. |

---

## 8. File-by-File Manifest

### Phase P0: GCP Project Setup & Validation

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `infra/setup-gcp.sh` | Create | S | Shell script to enable all required GCP APIs. | Automates API enablement for reproducibility. Key Variable: `firstargolisproject-338816`. | `gcloud` CLI | Script runs without errors; `gcloud services list` confirms all APIs are enabled. |
| `infra/iam-setup.sh` | Create | M | Creates service accounts and binds IAM roles. | Implements least-privilege per PRD §6.2. Each agent gets dataset-scoped access. Key consideration: separate runtime = separate SA. | `gcloud` CLI, setup-gcp.sh | 5 service accounts exist; `gcloud iam service-accounts list` confirms. IAM bindings verified via `gcloud projects get-iam-policy`. |
| `infra/secret-manager-setup.sh` | Create | S | Creates Secret Manager secrets (placeholders — values added after deployment). | PRD §6.4 mandates all secrets in Secret Manager. | `gcloud` CLI, setup-gcp.sh | Secrets exist in Secret Manager; `gcloud secrets list` confirms. |
| `.env.example` | Create | S | Documents required environment variables for local development. | Developer onboarding — shows what env vars are needed without exposing values. | — | File lists all required env vars with placeholder values and comments. |
| `.gitignore` | Create | S | Git ignore patterns for all subprojects. | Prevents committing secrets, build artifacts, virtual environments. | — | `.env`, `__pycache__`, `node_modules`, `.venv`, `dist/` excluded. |

---

### Phase P1: Agent Backend — Scaffold & Structure

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `agents/nba-stats-agent/` (full scaffold) | Create | S | Scaffold NBA agent project via `agents-cli scaffold create nba-stats-agent --agent adk --deployment-target agent_runtime --prototype`. | Skill: `google-agents-cli-scaffold`. Prototype-first pattern — add deployment later. | `agents-cli` installed | `agents-cli info` shows valid project config. `uv run python -c "from app.agent import root_agent"` succeeds. |
| `agents/fan-engagement-agent/` (full scaffold) | Create | S | Scaffold Fan Engagement agent project via `agents-cli scaffold create fan-engagement-agent --agent adk --deployment-target agent_runtime --prototype`. | Same scaffold pattern. | `agents-cli` installed | `agents-cli info` shows valid project config. Import check succeeds. |
| `agents/router-agent/` (full scaffold) | Create | S | Scaffold Router agent project via `agents-cli scaffold create router-agent --agent adk --deployment-target agent_runtime --prototype`. | Same scaffold pattern. | `agents-cli` installed | `agents-cli info` shows valid project config. Import check succeeds. |

---

### Phase P2: Agent Backend — NBA Stats Agent

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `agents/nba-stats-agent/app/prompts.py` | Create | M | System prompt for the NBA Stats Agent. Includes: dataset scope description, table schemas, SQL-only-SELECT constraint, response format instructions (include SQL in output), error handling guidance. | Centralizes prompt text as a constant. Pattern from sample: instruction string in agent definition. Skill: `bigquery-sql` informs SQL optimization hints in the prompt. | — | Prompt constant defined. References all 5 NBA tables and their key columns. Includes SELECT-only constraint. |
| `agents/nba-stats-agent/app/agent.py` | Modify | M | Define `root_agent` with `BigQueryToolset` configured for `firstargolisproject-338816.NBA_stats` dataset. Model: `gemini-3.5-flash`. Temperature: 0.2 for SQL determinism. | Pattern adopted from sample `agent.py`: `BigQueryCredentialsConfig` + `BigQueryToolset` + `Agent`. Skill: `google-agents-cli-adk-code`. Key Variable: project ID and dataset ID. | `prompts.py`, `google-adk`, `google-auth` | `agents-cli run "Who are the top 5 scorers of all time?"` returns a correct answer with SQL. |
| `agents/nba-stats-agent/app/.env` | Modify | S | Set `GOOGLE_CLOUD_PROJECT=firstargolisproject-338816`, `GOOGLE_CLOUD_LOCATION=global`, `GOOGLE_GENAI_USE_VERTEXAI=True`. | Required for ADK to resolve Vertex AI credentials and model. Key Variables used. | — | `agents-cli run` uses correct project and model. |
| `agents/nba-stats-agent/tests/unit/test_prompts.py` | Create | S | Unit tests for prompt constants: verify they contain required table names, contain SELECT-only constraint, don't contain placeholder text. | TDD: test prompt correctness before agent is assembled. Skill: `test-driven-development`. | `pytest` | `uv run pytest tests/unit/ -v` passes. |
| `agents/nba-stats-agent/tests/eval/eval_config.yaml` | Create | S | Eval configuration: metrics (tool_trajectory_avg_score, response_match_score), thresholds, model for judge. | Skill: `google-agents-cli-eval`. | `agents-cli` | Config is valid YAML. `agents-cli eval run` executes without config errors. |
| `agents/nba-stats-agent/tests/eval/datasets/nba_eval.json` | Create | M | 20–30 eval cases covering: simple lookups, aggregations, joins, temporal filters, no-result cases, ambiguous questions. | Eval dataset per `agents-cli eval` schema. | eval_config.yaml | `agents-cli eval run` completes. ≥90% SQL correctness rate. |

---

### Phase P3: Agent Backend — Fan Engagement Agent

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `agents/fan-engagement-agent/app/prompts.py` | Create | M | System prompt for the Fan Engagement Agent. Describes Portland Picklers context, all 7 tables, key join patterns (`fan_email` as join key), SELECT-only constraint. | Same rationale as NBA prompts.py. The `fan_email` join key is critical — discovered via schema inspection (skill: `discovering-gcp-data-assets`). | — | Prompt references all fan engagement tables and their join relationships. |
| `agents/fan-engagement-agent/app/agent.py` | Modify | M | Define `root_agent` with `BigQueryToolset` configured for `firstargolisproject-338816.portland_fans_bronze`. | Same pattern as NBA agent. Key Variable: dataset ID `portland_fans_bronze`. | `prompts.py` | `agents-cli run "How many season ticket holders are there?"` returns correct answer with SQL. |
| `agents/fan-engagement-agent/app/.env` | Modify | S | Same env vars as NBA agent. | Required for ADK. | — | Agent runs locally. |
| `agents/fan-engagement-agent/tests/unit/test_prompts.py` | Create | S | Unit tests for fan engagement prompt constants. | TDD skill. | `pytest` | `uv run pytest tests/unit/ -v` passes. |
| `agents/fan-engagement-agent/tests/eval/eval_config.yaml` | Create | S | Eval configuration. | Eval skill. | `agents-cli` | Valid config. |
| `agents/fan-engagement-agent/tests/eval/datasets/fan_eval.json` | Create | M | 20–30 eval cases: fan demographics, ticket sales analysis, survey satisfaction, spending patterns, join queries. | Eval dataset covering the range of expected questions. | eval_config.yaml | `agents-cli eval run` completes. ≥90% correctness. |

---

### Phase P4: Agent Backend — Router Agent

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `agents/router-agent/app/prompts.py` | Create | L | Router Agent system prompt. Describes: two available domains (NBA stats, Portland Picklers fan engagement), routing rules, cross-dataset rejection rules, out-of-scope refusal rules, response format. | The Router's prompt is the most complex — it must achieve 100% routing accuracy per the PRD success metrics. | — | Prompt includes all routing rules, domain descriptions, and refusal templates. |
| `agents/router-agent/app/agent.py` | Modify | L | Define `root_agent` with `RemoteA2aAgent` sub-agents pointing to the deployed NBA and Fan Engagement Agent Runtime endpoints. Includes `generate_content_config` for temperature control. | Key consideration: separate runtime per agent → Remote A2A for inter-agent communication. Skill: `google-agents-cli-adk-code` (RemoteA2aAgent pattern from §4 Multi-Agent Systems). | `prompts.py`, NBA and Fan agents deployed | `agents-cli run "What was LeBron's PPG in 2023?"` correctly routes to NBA agent and returns answer. `agents-cli run "What's the weather?"` returns polite refusal. |
| `agents/router-agent/app/.env` | Modify | S | Env vars including `NBA_AGENT_ENDPOINT` and `FAN_AGENT_ENDPOINT` for RemoteA2aAgent URLs. | Needed for remote agent references. | — | Agent resolves both sub-agent endpoints. |
| `agents/router-agent/tests/unit/test_routing.py` | Create | M | Unit tests for routing prompt: verify it contains both domain descriptions, contains refusal rules, doesn't contain placeholders. | TDD skill. | `pytest` | Tests pass. |
| `agents/router-agent/tests/eval/eval_config.yaml` | Create | S | Eval config for routing accuracy. | Eval skill. | `agents-cli` | Valid config. |
| `agents/router-agent/tests/eval/datasets/router_eval.json` | Create | M | 30–40 eval cases: 10 NBA questions, 10 fan questions, 10 out-of-scope, 10 cross-dataset rejection. | Most critical eval set — must achieve 100% routing accuracy per PRD. | eval_config.yaml | `agents-cli eval run` completes. 100% routing accuracy. |

---

### Phase P5: Agent Evaluation

No new files — this phase uses the eval files created in P2–P4. Work is iterative: run eval → analyze failures → tune prompts → re-run.

---

### Phase P6: Agent Deployment to Agent Runtime

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `agents/nba-stats-agent/deployment/terraform/` | Modify | M | Terraform config for Agent Runtime deployment. Auto-generated by `agents-cli scaffold enhance . --deployment-target agent_runtime`. | Skill: `google-agents-cli-deploy`. Key consideration: each agent in its own runtime. | Scaffold enhance | Terraform valid: `terraform validate` passes. |
| `agents/fan-engagement-agent/deployment/terraform/` | Modify | M | Same as above for fan agent. | Same rationale. | Scaffold enhance | Terraform valid. |
| `agents/router-agent/deployment/terraform/` | Modify | M | Same as above for router agent. | Same rationale. | Scaffold enhance | Terraform valid. |

**Deployment commands** (executed in this order):
1. `cd agents/nba-stats-agent && agents-cli deploy --service-account nba-agent-sa@... --project firstargolisproject-338816`
2. `cd agents/fan-engagement-agent && agents-cli deploy --service-account fan-agent-sa@... --project firstargolisproject-338816`
3. Update Router's `.env` with NBA and Fan agent endpoint URLs.
4. `cd agents/router-agent && agents-cli deploy --service-account router-agent-sa@... --secrets "NBA_AGENT_ENDPOINT=nba-agent-endpoint,FAN_AGENT_ENDPOINT=fan-agent-endpoint" --project firstargolisproject-338816`

**Definition of Done for Phase:** All three agents deployed. `agents-cli run --url <router-endpoint> "Who are the top scorers?"` returns correct NBA answer. `agents-cli run --url <router-endpoint> "How many season ticket holders?"` returns correct fan answer. `agents-cli run --url <router-endpoint> "What's the weather?"` returns polite refusal.

---

### Phase P7: Frontend — React Chat UI

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `frontend/` (Vite scaffold) | Create | S | Initialize React project: `npx -y create-vite@latest ./ --template react-ts`. | PRD §4.2 specifies React. Vite for fast dev server. | Node.js | `npm run dev` serves the app at localhost. |
| `frontend/src/index.css` | Create | M | Tailwind v4 configuration + design tokens: dark mode colors, typography (Google Fonts — Inter), spacing, animation keyframes. | PRD FR-8: dark mode default, professional typography, Google Cloud aesthetic. | `@tailwindcss/vite` | Dark mode renders by default. Custom fonts load. |
| `frontend/tailwind.config.ts` | Create | S | Tailwind v4 configuration: content paths, theme extensions. | Required for Tailwind setup. | — | Tailwind classes apply correctly in components. |
| `frontend/src/lib/types.ts` | Create | S | TypeScript interfaces: `ChatMessage`, `AgentResponse`, `ChatSession`. | Type safety for the entire frontend. | — | All interfaces compile without errors. |
| `frontend/src/lib/api.ts` | Create | M | Agent Runtime API client: `createSession()`, `sendMessage()`, error handling, response parsing. Extracts SQL and tabular data from agent responses. | Abstracts API complexity from components. If OQ2 requires a BFF proxy, this is the only file that changes. | `types.ts` | `sendMessage()` returns typed `AgentResponse`. Error cases return structured error objects. |
| `frontend/src/lib/utils.ts` | Create | S | Utility functions: `cn()` (class merging), `formatTimestamp()`, `parseSqlFromResponse()`, `parseTableFromResponse()`. | Shared utilities for components. | — | All utility functions have correct output for test inputs. |
| `frontend/src/hooks/useChat.ts` | Create | M | React hook managing chat state: message list, loading state, session ID, send message, new chat, error state. | Single source of truth for chat state. Clean separation from UI components. | `api.ts`, `types.ts` | Hook manages full message lifecycle. New Chat resets state. |
| `frontend/src/hooks/useAgentRuntime.ts` | Create | M | React hook for Agent Runtime connection: session creation, message sending, response parsing. | Separates API concerns from chat state management. | `api.ts` | Hook creates sessions and sends messages correctly. |
| `frontend/src/components/Header.tsx` | Create | S | App header with "ADK Data Agents" title, branding, and "New Chat" button. | PRD FR-8: professional branding, FR-10: New Chat button. | Shadcn/ui Button | Renders title and functional New Chat button. |
| `frontend/src/components/ChatContainer.tsx` | Create | M | Main layout component: full-screen flex layout with Header, MessageThread, ChatInput. | PRD FR-7: full-screen chat interface. | All child components | Full-screen layout with proper flex arrangement. |
| `frontend/src/components/MessageThread.tsx` | Create | M | Scrollable message list. Auto-scrolls to bottom on new messages. Renders UserMessage or AgentMessage for each item. | PRD FR-7: scrollable conversation thread. | `MessageBubble`, `UserMessage`, `AgentMessage` | Messages render in order. Auto-scroll works. |
| `frontend/src/components/UserMessage.tsx` | Create | S | User message bubble with right-aligned styling, user avatar. | PRD FR-7: clear visual distinction between user and agent. | — | User messages render with distinct styling from agent messages. |
| `frontend/src/components/AgentMessage.tsx` | Create | M | Agent message bubble with left-aligned styling, renders text content, optional SqlCodeBlock, optional DataTable. | PRD FR-9: response rendering with text, SQL, tables. | `SqlCodeBlock`, `DataTable` | Agent messages render all three content types correctly. |
| `frontend/src/components/SqlCodeBlock.tsx` | Create | M | Collapsible/expandable code block with SQL syntax highlighting. Uses a lightweight highlighter (Prism or Shiki). | PRD FR-4: SQL transparency — collapsible code block, visible but not intrusive. | Syntax highlight library | SQL renders with syntax highlighting. Click to expand/collapse works. |
| `frontend/src/components/DataTable.tsx` | Create | M | Styled HTML table for tabular query results. Alternating row colors, header styling, horizontal scroll for wide tables. | PRD FR-9: styled HTML tables with alternating rows and horizontal scroll. | — | Tables render with alternating rows. Wide tables scroll horizontally. |
| `frontend/src/components/ChatInput.tsx` | Create | M | Text input with send button. Handles Enter key, disabled state while loading, auto-focus. | PRD FR-7: text input field and send button. | Shadcn/ui Input, Button | Enter sends message. Input disabled during loading. Auto-focuses on mount. |
| `frontend/src/components/TypingIndicator.tsx` | Create | S | Animated typing indicator (3 bouncing dots) shown while waiting for agent response. | PRD FR-9: loading/typing indicator while agent processes. | — | Animation plays smoothly. Visible only during loading state. |
| `frontend/src/components/NewChatButton.tsx` | Create | S | Button that clears conversation and starts fresh session. No confirmation dialog. | PRD FR-10: New Chat button, no confirmation needed. | `useChat` hook | Clicking clears all messages and creates a new session. |
| `frontend/src/App.tsx` | Modify | M | Root component wiring: ChatContainer with all hooks and state. | Entry point for the SPA. | All components and hooks | App renders complete chat interface. |
| `frontend/src/main.tsx` | Modify | S | React DOM render with root element. | Standard Vite entry point. | — | App mounts correctly. |
| `frontend/Dockerfile` | Create | M | Multi-stage build: (1) Node build stage, (2) Nginx serve stage. Builds React app and serves static files via Nginx on port 8080. | PRD §7.3: Cloud Run container on port 8080. | `nginx.conf` | `docker build` succeeds. Container serves app on port 8080. |
| `frontend/nginx.conf` | Create | S | Nginx configuration: serve static files, SPA fallback (all routes → index.html), gzip compression. | Required for SPA routing in a containerized Nginx setup. | — | Nginx serves the SPA correctly with client-side routing. |
| `frontend/package.json` | Modify | S | Add dependencies: `@shadcn/ui`, Tailwind v4, syntax highlighter, DOMPurify. | Required packages for the UI. | — | `npm install` succeeds. |

---

### Phase P8: Frontend ↔ Agent Integration

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `frontend/src/lib/api.ts` | Modify | M | Update API client with actual Agent Runtime endpoint URL. Implement auth header (API key or OAuth). Handle CORS — if no CORS support, redirect to BFF proxy. | Resolves OQ2 and OQ3 from the design doc. | Deployed Router Agent | Frontend successfully sends questions and receives responses from the deployed Router Agent. |
| `frontend/src/lib/proxy.ts` (conditional) | Create | M | **Only if CORS is not supported:** Thin backend proxy on Cloud Run that forwards requests to Agent Runtime. | Fallback for OQ2 if Agent Runtime doesn't support browser-origin CORS. | Agent Runtime endpoint | Proxy forwards requests correctly. Frontend works through proxy. |

---

### Phase P9: CI/CD Pipeline

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `cloudbuild.yaml` | Create | M | Cloud Build pipeline for frontend: lint → test → build Docker image → push to Artifact Registry → deploy to Cloud Run. Triggered on Git push. | PRD §7.3: Cloud Build for CI/CD. | Artifact Registry repo, Cloud Run service | Pipeline triggers on push, all stages pass, new revision deployed to Cloud Run. |

---

### Phase P10: Observability & Monitoring

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `infra/monitoring-setup.sh` | Create | S | Creates Cloud Monitoring alerting policies: error rate > 10% over 5 min, latency P95 > 20s. | PRD §7.3: Cloud Monitoring alerts. | `gcloud` CLI | Alert policies visible in Cloud Console. Test alert fires on simulated condition. |
| `docs/architecture.md` | Create | S | Architecture documentation with diagrams, service inventory, and observability dashboard links. | PRD Sprint 4: documentation deliverable. | — | Document covers architecture, deployed services, and monitoring links. |

---

### Phase P11: Agent Registry & Publication

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| (No new files — CLI commands only) | — | S | Run `agents-cli publish gemini-enterprise` for each agent. | Key consideration: register each agent in Agent Registry. Skill: `google-agents-cli-publish`. | Deployed agents | All three agents listed in Agent Registry. `agents-cli publish --list` shows them. |

---

### Phase P12: Integration Testing & Demo Prep

| File Path | Create/Modify | Complexity | Purpose | Rationale | Key Dependencies | Definition of Done |
|-----------|--------------|-----------|---------|-----------|-----------------|-------------------|
| `docs/demo-script.md` | Create | M | Step-by-step demo script with sample questions for both domains, expected behaviors, and talking points. | PRD Sprint 4: demo dry run deliverable. | — | Script covers 10+ questions spanning both domains, out-of-scope, and cross-dataset scenarios. |
| `README.md` | Create | M | Project README: overview, architecture diagram, setup instructions, deployment guide, demo instructions. | PRD Sprint 4: documentation deliverable. | — | New developer can set up and run the project by following the README. |

---

## 9. Sequencing & Dependencies

```mermaid
gantt
    title ADK Data Agents — Implementation Sequence
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    
    section Foundation
    P0 GCP Setup & Validation          :p0, 2026-07-29, 3d
    P1 Agent Scaffolding               :p1, after p0, 1d
    
    section Agent Backend
    P2 NBA Stats Agent                 :p2, after p1, 4d
    P3 Fan Engagement Agent            :p3, after p1, 4d
    P4 Router Agent                    :p4, after p2, 5d
    P5 Agent Evaluation (iterative)    :p5, after p4, 4d
    P6 Agent Runtime Deployment        :p6, after p5, 3d
    P11 Agent Registry Publication     :p11, after p6, 1d
    
    section Frontend
    P7 React Chat UI                   :p7, after p0, 8d
    
    section Integration
    P8 Frontend ↔ Agent Integration    :p8, after p6, 3d
    P9 CI/CD Pipeline                  :p9, after p8, 2d
    P10 Observability & Monitoring     :p10, after p8, 1d
    P12 Integration Testing & Demo     :p12, after p9, 3d
```

**Critical path:** P0 → P1 → P2 → P4 → P5 → P6 → P8 → P9 → P12

**Parallelizable work:**
- P2 (NBA Agent) and P3 (Fan Agent) can run in parallel after P1.
- P7 (Frontend) can start after P0 and run in parallel with all agent backend work (P2–P6).
- P10 and P11 can run in parallel with P9.

> **Skill applied: `subagent-driven-development`** — P2 and P3 are independent tasks suitable for parallel subagent execution. P7 is also independent from the agent backend work. The Router Agent (P4) is the first sequential dependency that requires both P2 and P3 to be complete.

**High-complexity items on the critical path:**
- **P4 (Router Agent)** — The most complex agent: inter-agent communication via Remote A2A, comprehensive routing logic, and the highest accuracy requirements (100% routing).
- **P7 (React Chat UI)** — Largest file count, but parallelizable. Not on the critical path unless it takes longer than the agent backend.

---

## 10. Milestone-Level Definition of Done

| Milestone | Phase(s) | Definition of Done |
|-----------|---------|-------------------|
| **M1: Infrastructure Ready** | P0 | All APIs enabled. All service accounts created with correct IAM bindings. Secret Manager secrets created. BigQuery datasets accessible from each agent service account. |
| **M2: Agents Scaffolded** | P1 | Three agent projects scaffolded. `agents-cli info` shows valid config for each. Each project's `root_agent` is importable. |
| **M3: Specialized Agents Working** | P2, P3 | Both NBA and Fan Engagement agents answer questions correctly in local development via `agents-cli run`. Unit tests pass. |
| **M4: Router Agent Working** | P4 | Router correctly routes to both specialized agents, rejects out-of-scope questions, and refuses cross-dataset queries — all validated locally. |
| **M5: Agents Evaluated** | P5 | ≥90% SQL correctness for both specialized agents. 100% routing accuracy for the Router. All eval thresholds met. |
| **M6: Agents Deployed** | P6 | All three agents deployed to Agent Runtime. End-to-end flow works via `agents-cli run --url <endpoint>`. Each agent runs in its own runtime instance with its own service account. |
| **M7: Frontend Complete** | P7 | React chat UI renders correctly with dark mode, message threading, SQL code blocks, data tables, typing indicator, and New Chat functionality. |
| **M8: End-to-End Integration** | P8 | Frontend successfully communicates with Router Agent via Agent Runtime. Full user flow works: type question → get answer with SQL and tables. Error states render correctly. |
| **M9: Production Ready** | P9, P10, P11, P12 | CI/CD pipeline triggers and deploys. Monitoring alerts configured. Agents registered in Agent Registry. Demo script validated with stakeholders. README complete. |

---

## 11. Key Considerations Compliance

| # | Consideration | Where Satisfied | How |
|---|---------------|----------------|-----|
| KC1 | Deploy each agent in its own separate runtime environment | P6, file manifest (3 separate `agents-cli deploy` commands) | Each of the 3 agents (Router, NBA, Fan Engagement) has its own `agents-cli scaffold create`, its own `deployment/terraform/`, and its own `agents-cli deploy`. Each gets a separate Agent Runtime instance with a dedicated service account. |
| KC2 | Register each agent in Agent Registry | P11 | `agents-cli publish gemini-enterprise` is run for each of the three agents after deployment. |
| KC3 | In each output document, include WHERE and HOW each skill/plugin was applied | §12 of this document + Part C of design-doc.md | The Skills/Plugins Application Log below provides a complete mapping. |

---

## 12. Skills/Plugins Application Log

| Skill/Plugin | Where Applied in Implementation Plan | How Applied |
|--------------|--------------------------------------|-------------|
| **discovering-gcp-data-assets** | §3 (Data Model), P2/P3 file manifests | Used BigQuery MCP tools (`list_table_ids`, `get_table_info`) to discover all 12 tables across both datasets. The discovered schemas (column names, types, row counts, join keys) are the foundation for agent prompts and eval datasets. The `fan_email` join key pattern in the Portland Picklers data was identified through this discovery process. |
| **bigquery-sql** | §3 (Data Model notes), P2/P3 `prompts.py` rationale | SQL optimization rules (column pruning, predicate pushdown, `WHERE EXISTS` instead of `WHERE IN (SELECT)`) are embedded in agent system prompts. Agents are instructed to generate SELECT-only queries. |
| **google-agents-cli-adk-code** | §4 (API contracts), P2/P3/P4 `agent.py` definitions | ADK Python API patterns: `Agent` constructor with `model`, `name`, `description`, `instruction`, `tools`; `BigQueryToolset` + `BigQueryCredentialsConfig`; `RemoteA2aAgent` for inter-agent communication; `generate_content_config` for temperature control; `sub_agents` for delegation. |
| **google-agents-cli-scaffold** | P1 (all scaffold files), §2 (Directory Structure) | Three separate `agents-cli scaffold create` commands with `--agent adk --deployment-target agent_runtime --prototype`. Project layout follows the standard `app/`, `tests/eval/`, `tests/unit/`, `deployment/` convention. |
| **google-agents-cli-deploy** | P6 (deployment files), §5 (GCP Provisioning) | `agents-cli deploy` workflow with `--service-account`, `--secrets`, and `--project` flags. Service account architecture (`app_sa` per agent). Secret Manager integration via `--secrets` flag. Deploy decision matrix confirmed Agent Runtime as the target. |
| **google-agents-cli-workflow** | Overall phase structure, P5 (evaluation) | The implementation phases map directly to the workflow skill's phases: Phase 0 Understand (done in design doc), Phase 2 Scaffold (P1), Phase 3 Build (P2–P4), Phase 4 Evaluate (P5), Phase 5 Deploy (P6), Phase 6 Publish (P11), Phase 7 Observe (P10). |
| **google-agents-cli-eval** | P2/P3/P4 eval files, P5 | Eval datasets follow the `agents-cli eval` schema. Each agent has its own `eval_config.yaml` and `datasets/` directory. Behavioral testing uses eval with LLM-as-judge, not pytest assertions on LLM output. |
| **google-agents-cli-publish** | P11 | `agents-cli publish gemini-enterprise` for each deployed agent. |
| **test-driven-development** | P2/P3/P4 unit test files | Unit tests for prompt constants and utility functions follow TDD: write test first → watch fail → implement → watch pass. Behavioral tests use eval instead of pytest (per workflow skill guidance — LLM output is non-deterministic). |
| **subagent-driven-development** | §9 (Sequencing) | P2 (NBA Agent) and P3 (Fan Agent) identified as independent, parallelizable tasks suitable for subagent dispatch. P7 (Frontend) is also independent from agent backend work. The Router Agent (P4) is the convergence point. |

---

*End of Implementation Plan.*
