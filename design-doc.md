# ADK Data Agents — Design Document

| Field           | Value                         |
|-----------------|-------------------------------|
| **Document**    | Design Document               |
| **Product**     | ADK Data Agents               |
| **Version**     | 1.0                           |
| **Status**      | Draft                         |
| **Date**        | 2026-07-28                    |

---

## Part A — Business Problem Understanding

### The Problem We Are Solving

Today, when someone on a data-savvy team wants an answer from their organization's data, the path to that answer goes through dashboards. They open a BI tool, find the right dashboard (if one exists), scan charts and tables, and try to mentally connect the dots. If their specific question was not anticipated by the person who built the dashboard, they are stuck — they either file a request with an analyst and wait, or they try to write SQL themselves.

This is slow, rigid, and frustrating. Dashboard "sprawl" grows as teams keep building new reports to answer new questions, yet the gap between "I have a question" and "I have an answer" stays wide.

### Who Is the User?

The primary user is a **technical stakeholder**: data engineers, solution architects, developer advocates, and technical sales engineers. These people know SQL, know BigQuery, and understand what LLMs and agents can do. They are evaluating whether *conversational analytics* — simply asking a question in plain English and getting a data-backed answer — is a viable alternative to traditional BI.

They are not easily impressed by canned demos. They will push the system with complex questions, inspect the SQL it generates, and judge the experience by how real, transparent, and responsive it feels.

### What Does Success Look Like?

Success means a stakeholder can sit down in front of the application, type a natural-language question like *"Which NBA team had the best home record in the 2023 season?"* or *"How many season ticket holders do the Portland Picklers have?"*, and get back:

1. A clear, plain-English answer.
2. The exact SQL query that produced it (visible on demand).
3. A tabular breakdown of the data, if relevant.

All of this within about 15 seconds, in a polished, professional-looking chat interface. If they ask a question outside the system's scope, they get a friendly explanation of what it *can* help with — not an error or a hallucinated answer. The demo leaves them thinking: *"This could replace half of our internal dashboards."*

### What Pain Exists Today?

- **Dashboard rigidity**: Fixed layouts can't answer ad-hoc questions.
- **Analyst bottleneck**: New questions require new reports, creating delays.
- **Context switching**: Users navigate between multiple dashboards to synthesize insights.
- **Technical barrier**: Non-SQL users are locked out of direct data access entirely.

---

## Part B — Technical Approach

### Overview

We are building a chat application where users type questions in natural language and get answers drawn directly from BigQuery data. Behind the chat interface is a multi-agent system — three AI agents working together, each with a specific job:

1. **A Router Agent** that receives every question and decides where it should go.
2. **Two Specialized Agents** — one for NBA statistics, one for Portland Picklers fan engagement — that translate questions into SQL, run them against BigQuery, and compose answers.

The agents are built using Google's **Agent Development Kit (ADK)** and deployed to **Gemini Enterprise Agent Runtime** (a managed Google Cloud platform that hosts and runs agents). The chat UI is a **React** web application deployed on **Cloud Run**.

### The Big Components

#### 1. Router Agent — The Traffic Cop

The Router Agent is the entry point for every user message. Its job is classification and routing:

- If the question is about NBA statistics → hand it to the NBA Stats Agent.
- If the question is about Portland Picklers fan data → hand it to the Fan Engagement Agent.
- If the question spans both datasets (e.g., "Compare NBA attendance to Picklers attendance") → politely refuse and explain why.
- If the question is completely off-topic (e.g., "What's the weather?") → politely decline and list what it *can* help with.

The Router Agent does not query any data itself. It is an orchestrator — a "traffic cop" — implemented as an ADK `Agent` with two `sub_agents`. ADK's built-in LLM delegation handles the actual handoff: the Router's system prompt instructs Gemini to route based on the question's content, and the sub-agent `description` fields help the model choose correctly.

#### 2. NBA Stats Agent — The Basketball Expert

This agent handles anything related to NBA basketball data. When it receives a question, it:

1. Inspects the schema of the `NBA_stats` BigQuery dataset (tables: `Players`, `Player_Stats`, `Games`, `Team_Stats`, `Team_Histories`).
2. Uses Gemini 3.5 Flash to generate a SQL `SELECT` query.
3. Executes the query against BigQuery via ADK's `BigQueryToolset`.
4. Formulates a natural-language answer that includes both the result and the SQL.

The agent uses `BigQueryToolset` — a first-party ADK integration that handles schema introspection, SQL generation, and query execution without requiring a separate server or service.

#### 3. Portland Picklers Fan Engagement Agent — The Fan Data Expert

Identical in architecture to the NBA agent, but pointed at the `portland_fans_bronze` dataset (tables: `picklers_fan_profile_bronze`, `picklers_game_info_bronze`, `picklers_ticket_sales_bronze`, `picklers_postgame_survey_bronze`, `picklers_historic_fan_attributes_bronze`, and two additional derived tables). This agent answers questions about fan demographics, ticket sales, game attendance, survey responses, and fan engagement history.

#### 4. React Chat UI — The User-Facing Interface

A single-page web application built with React, Shadcn/ui components, and Tailwind CSS v4. It provides:

- A full-screen chat interface with a text input and send button.
- Clear visual separation between user messages and agent responses.
- Syntax-highlighted, collapsible SQL code blocks.
- Styled HTML tables for tabular data.
- A dark-mode-first design with smooth animations and a typing indicator.
- A "New Chat" button to reset the conversation.

The React app communicates directly with the Gemini Enterprise Agent Runtime API over HTTPS. Each conversation is tracked by a session ID managed by Agent Runtime's native session service. There is no backend-for-frontend layer in the MVP — the SPA calls the Agent Runtime API directly.

> **Open question (OQ2 from the PRD):** Direct browser-to-Agent Runtime API calls require CORS support. If the Agent Runtime API does not support CORS for browser origins, we will need to add a thin proxy layer (a lightweight backend on Cloud Run). This must be validated during Sprint 1.

#### 5. Agent Runtime — The Managed Hosting Layer

Gemini Enterprise Agent Runtime is Google's managed platform for deploying ADK agents. It handles:

- **Session management**: Multi-turn conversation memory (in-memory, resets on page refresh).
- **Scaling**: Automatic scaling with scale-to-zero for cost efficiency.
- **API endpoint**: A managed HTTPS endpoint the frontend calls.

Each agent (Router, NBA, Fan Engagement) is deployed in its own separate runtime environment on Agent Runtime. This follows the key consideration of runtime isolation per agent — each agent has its own service account, its own scaling configuration, and its own deployment lifecycle.

#### 6. BigQuery — The Data Layer

Two existing datasets in project `firstargolisproject-338816`:

| Dataset | Tables | Rows (approx.) |
|---------|--------|-----------------|
| `NBA_stats` | `Players` (6.5K), `Player_Stats`, `Games` (72K), `Team_Stats`, `Team_Histories` | ~150K total |
| `portland_fans_bronze` | `picklers_fan_profile_bronze` (2K), `picklers_ticket_sales_bronze` (36K), `picklers_game_info_bronze`, `picklers_postgame_survey_bronze`, `picklers_historic_fan_attributes_bronze`, + 2 derived | ~50K total |

These datasets are read-only. The agents never write to them.

### How the Components Fit Together

Here is the end-to-end flow when a user asks a question:

```mermaid
sequenceDiagram
    participant User as User Browser
    participant UI as React SPA<br/>(Cloud Run)
    participant AR_Router as Agent Runtime<br/>(Router Agent)
    participant AR_NBA as Agent Runtime<br/>(NBA Stats Agent)
    participant AR_Fan as Agent Runtime<br/>(Fan Engagement Agent)
    participant BQ as BigQuery

    User->>UI: Types question
    UI->>AR_Router: HTTPS POST (question + session_id)
    
    alt NBA question
        AR_Router->>AR_NBA: Delegates via sub-agent routing
        AR_NBA->>BQ: SQL SELECT via BigQueryToolset
        BQ-->>AR_NBA: Query results
        AR_NBA-->>AR_Router: Answer + SQL + tabular data
    else Fan Engagement question
        AR_Router->>AR_Fan: Delegates via sub-agent routing
        AR_Fan->>BQ: SQL SELECT via BigQueryToolset
        BQ-->>AR_Fan: Query results
        AR_Fan-->>AR_Router: Answer + SQL + tabular data
    else Out-of-scope / Cross-dataset
        AR_Router-->>AR_Router: Generates polite refusal
    end
    
    AR_Router-->>UI: Full response (JSON)
    UI-->>User: Renders answer, SQL block, table
```

**Data flow summary:**

1. User types a question in the React chat UI.
2. The SPA sends the question (with a session ID for conversation continuity) to the Router Agent's endpoint on Agent Runtime.
3. The Router Agent classifies the question and either delegates to the correct Specialized Agent or returns a refusal.
4. The Specialized Agent uses Gemini 3.5 Flash to generate SQL, executes it via `BigQueryToolset`, and composes an answer.
5. The response flows back through the Router to the UI, which renders the answer, SQL, and any tabular data.

### How It Fits Into the Broader Ecosystem

```mermaid
graph TB
    subgraph "User Layer"
        Browser["Desktop Browser"]
    end

    subgraph "Presentation Layer (Cloud Run)"
        UI["React SPA<br/>Shadcn/ui + Tailwind v4"]
    end

    subgraph "Agent Layer (Agent Runtime)"
        Router["Router Agent"]
        NBA["NBA Stats Agent"]
        Fan["Fan Engagement Agent"]
    end

    subgraph "Data Layer (BigQuery)"
        DS1["NBA_stats Dataset"]
        DS2["portland_fans_bronze Dataset"]
    end

    subgraph "Supporting Services"
        SM["Secret Manager"]
        CL["Cloud Logging"]
        CT["Cloud Trace"]
        CM["Cloud Monitoring"]
        AR["Artifact Registry"]
        CB["Cloud Build"]
    end

    Browser -->|HTTPS| UI
    UI -->|HTTPS| Router
    Router -->|LLM Delegation| NBA
    Router -->|LLM Delegation| Fan
    NBA -->|BigQueryToolset| DS1
    Fan -->|BigQueryToolset| DS2
    
    SM -.->|Secrets| UI
    SM -.->|Secrets| Router
    CL -.->|Logs| Router
    CL -.->|Logs| NBA
    CL -.->|Logs| Fan
    CT -.->|Traces| Router
    CM -.->|Alerts| UI
    CB -->|CI/CD| AR
    AR -->|Images| UI
```

- **GCP Project:** `firstargolisproject-338816`
- **CI/CD:** Cloud Build triggers on Git push, builds a Docker image, pushes to Artifact Registry, and deploys the React app to Cloud Run. Agent deployments use `agents-cli deploy`.
- **Observability:** Cloud Logging captures structured logs from all agents. Cloud Trace provides distributed tracing. Cloud Monitoring provides basic uptime checks and alerting.
- **Secrets:** All sensitive configuration (Agent Runtime endpoint URLs, API keys) is stored in Secret Manager and injected as environment variables.

### Key Technical Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Agent framework | Google ADK | First-party, purpose-built for Gemini, native BigQuery integration |
| Agent hosting | Gemini Enterprise Agent Runtime | Managed session management, scaling, and API endpoint — no custom infrastructure needed |
| BigQuery integration | ADK `BigQueryToolset` | First-party, simpler than MCP Toolbox, no additional infrastructure |
| LLM model | Gemini 3.5 Flash (global) | Fast, cost-efficient, good at SQL generation |
| Frontend framework | React + Shadcn/ui + Tailwind v4 | Modern, component-based, polished UI library |
| Frontend hosting | Cloud Run | Scale-to-zero, managed HTTPS, flexible for future backend needs |
| Multi-agent pattern | LLM delegation via `sub_agents` | ADK-native pattern; Router uses Gemini to classify and delegate |
| Session management | Agent Runtime native sessions | No custom session store needed; in-memory is acceptable for a demo |
| Deployment isolation | Each agent in its own runtime | Follows key consideration; enables independent scaling and least-privilege IAM |

---

## Part C — Adopted Patterns & Considerations

### Patterns from the Sample Repository (`agent.py`)

The provided [agent.py](file:///Users/ferozmulla/Desktop/experimental-coder/BQ-ADK-Agents/BQ-ADK-Agent-Design/agent.py) demonstrates a minimal but instructive ADK agent pattern. The following patterns were adopted:

| Pattern | Adopted? | How It Influences the Design |
|---------|----------|------------------------------|
| **`BigQueryCredentialsConfig` + `BigQueryToolset`** | ✅ Yes | Each Specialized Agent will use this exact pattern to configure BigQuery access. The credentials config uses `google.auth.default()` for credential resolution, which works seamlessly with both local development (ADC) and deployed environments (service account). |
| **`Agent` constructor with `model`, `name`, `description`, `instruction`, `tools`** | ✅ Yes | All three agents follow this constructor pattern. The `description` field is especially important — the Router Agent relies on it for LLM delegation. |
| **`root_agent` naming convention** | ✅ Modified | The sample uses `root_agent` for a single agent. In our multi-agent system, each agent project will have its own `root_agent` (per the `agents-cli` convention where `root_agent` is the entry point). The Router Agent is the `root_agent` of the root project. |
| **`get_bigquery_agent()` factory function** | ❌ Not adopted | This pattern provides a getter but adds no value in our architecture. ADK and `agents-cli` expect a `root_agent` module-level variable. |
| **`dotenv.load_dotenv()`** | ✅ Yes | Used in local development for loading `.env` files with project configuration. In deployed environments, configuration comes from Secret Manager via environment variables. |
| **Hardcoded project ID in instruction** | ❌ Not adopted | The sample hardcodes `<YOUR_PROJECT_ID>` in the instruction string. We will use dynamic state injection or environment variables to avoid hardcoding GCP project identifiers in agent instructions. |

### Key Considerations Honored

| Consideration | How It Shapes the Design |
|---------------|--------------------------|
| **"Deploy each agent in its own separate runtime environment"** | The Router Agent, NBA Stats Agent, and Fan Engagement Agent each get their own Agent Runtime deployment. This means three separate `agents-cli deploy` commands, three separate service accounts, and three separate scaling configurations. The Router Agent references the sub-agents via remote Agent Runtime endpoints (or ADK's `RemoteA2aAgent` / `AgentTool` pattern). This is the most significant architectural decision driven by this consideration — it transforms the system from a monolithic multi-agent deployment into a distributed one. |
| **"Register each agent in Agent Registry"** | After deployment, each agent will be registered using `agents-cli publish gemini-enterprise`. This enables discovery and management through the Gemini Enterprise Agent Platform. |
| **"Include a short note indicating WHERE and HOW each skill/plugin was applied"** | See the Skills/Plugins Application Log below. |

### Skills/Plugins Application Log

| Skill/Plugin | Where Applied | How Applied |
|--------------|---------------|-------------|
| **discovering-gcp-data-assets** | Part B (Data Layer section) | Used to discover and inspect the actual BigQuery datasets — `NBA_stats` (5 tables) and `portland_fans_bronze` (7 tables) — via the BigQuery MCP tools (`list_table_ids`, `get_table_info`). The discovered schemas informed the data model description and the agent instruction design. |
| **bigquery-sql** | Part B (Specialized Agent descriptions) | Informed the design decision that agents will generate `SELECT`-only queries with column pruning and predicate pushdown best practices embedded in the agent instructions. |
| **google-agents-cli-adk-code** | Part B (Multi-agent pattern, Agent definitions) | The ADK Python cheatsheet guided the choice of `sub_agents` for LLM delegation, `BigQueryToolset` for data access, `description` for delegation targeting, and `generate_content_config` for controlling temperature. |
| **google-agents-cli-scaffold** | Part B (Project structure) | The scaffold skill informed the project layout (`app/`, `tests/`, `pyproject.toml`), the prototype-first workflow (scaffold → build → evaluate → deploy), and the use of `agents-cli scaffold create` with `--deployment-target agent_runtime`. |
| **google-agents-cli-deploy** | Part B (Deployment isolation, Agent Runtime specifics) | The deploy skill informed the per-agent deployment strategy, the `agents-cli deploy` workflow, Secret Manager integration via `--secrets` flags, and the service account architecture (`app_sa` per environment). |
| **google-agents-cli-workflow** | Overall design approach | The workflow skill's phase model (Phase 0: Understand → Phase 1: Study → Phase 2: Scaffold → Phase 3: Build → Phase 4: Evaluate → Phase 5: Deploy → Phase 6: Publish → Phase 7: Observe) structures the entire implementation sequence. |
| **test-driven-development** | Part B (Testing approach) | TDD principles will guide unit test development for routing logic, scope classification, and error handling. Agent behavioral testing uses `agents-cli eval` (not pytest), per the workflow skill's guidance. |
| **subagent-driven-development** | Part B (Development approach) | The implementation plan will organize work into independent tasks suitable for parallel subagent execution — agent backend and frontend can be developed independently. |

---

## Open Questions Requiring Resolution Before Implementation

| # | Question | Impact |
|---|----------|--------|
| OQ1 | Does Agent Runtime support direct browser CORS, or do we need a BFF proxy? | Determines whether the frontend calls Agent Runtime directly or via a Cloud Run proxy. Affects Sprint 1 architecture. |
| OQ2 | What authentication mechanism does the frontend use to call Agent Runtime? (API key, OAuth, IAM) | Affects frontend auth flow and secret management approach. |
| OQ3 | With each agent in a separate runtime, how does the Router Agent communicate with sub-agents? Via `RemoteA2aAgent`, Agent Runtime API calls, or ADK's native multi-agent within a single deployment? | This is the central architectural question for the distributed deployment model. See discussion below. |

### Discussion: Distributed Agent Communication (OQ3)

The key consideration mandates that each agent runs in its own runtime. This creates a design tension with ADK's `sub_agents` pattern, which assumes agents run in the same process. Two approaches:

**Option A — Remote A2A:** The Router Agent uses `RemoteA2aAgent` to call the NBA and Fan Engagement Agents at their respective Agent Runtime endpoints. Each agent is independently deployed and addressable. This is the cleanest distributed pattern.

**Option B — Agent Tool wrapping:** The Router Agent uses `AgentTool` or a custom function tool that makes HTTP calls to the other agents' runtime endpoints. The Router stays in control and calls sub-agents as tools rather than delegating.

**Option C — Single deployment with logical separation:** Deploy all three agents in one Agent Runtime instance but structure the code as three separate agent modules. This simplifies communication (standard `sub_agents`) but may not fully satisfy the "separate runtime environment" consideration.

**Recommendation:** Option A (Remote A2A) is the cleanest match for the consideration. If A2A adds too much complexity for the MVP timeline, Option B provides a pragmatic middle ground. This should be discussed before implementation begins.

---

*End of Design Document.*
