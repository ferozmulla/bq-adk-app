# NBA Stats Agent (`adk-nba-stats-agent`)

The **NBA Stats Agent** translates natural-language questions about NBA basketball statistics into performant BigQuery SQL queries against `firstargolisproject-338816.NBA_stats`.

---

## Model & Data Focus

- **Model:** `gemini-3.5-flash` (`GOOGLE_CLOUD_LOCATION=global`)
- **BigQuery Target Dataset:** `firstargolisproject-338816.NBA_stats`
- **Tables:** `Players`, `Player_Stats`, `Games`, `Team_Stats`, `Team_Histories` (Enforces exact table casing).

---

## Security & IAM Model

- **Service Account:** `nba-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com`
- **IAM Roles:**
  - `roles/bigquery.jobUser` (Project-level)
  - `roles/aiplatform.user` (Project-level)
  - `roles/bigquery.dataViewer` (Dataset-level on `NBA_stats`)

---

## Production Deployment

- **Engine Resource Name:** `projects/439242279983/locations/us-central1/reasoningEngines/7328923947557191680`

```bash
# Test locally
agents-cli run "Who are the top 5 highest scoring players in NBA history?"

# Deploy to Agent Runtime
agents-cli deploy
```
