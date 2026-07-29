# Fan Engagement Agent (`adk-fan-engagement-agent`)

The **Fan Engagement Agent** translates natural-language questions about Portland Picklers fan demographics, ticket sales, and postgame surveys into BigQuery SQL queries against `firstargolisproject-338816.portland_fans_bronze`.

---

## Model & Data Focus

- **Model:** `gemini-3.5-flash` (`GOOGLE_CLOUD_LOCATION=global`)
- **BigQuery Target Dataset:** `firstargolisproject-338816.portland_fans_bronze`
- **Tables:** `picklers_fan_profile_bronze`, `picklers_game_info_bronze`, `picklers_ticket_sales_bronze`, `picklers_postgame_survey_bronze`, `picklers_historic_fan_attributes_bronze`.

---

## Security & IAM Model

- **Service Account:** `fan-agent-sa@firstargolisproject-338816.iam.gserviceaccount.com`
- **IAM Roles:**
  - `roles/bigquery.jobUser` (Project-level)
  - `roles/aiplatform.user` (Project-level)
  - `roles/bigquery.dataViewer` (Dataset-level on `portland_fans_bronze`)

---

## Production Deployment

- **Engine Resource Name:** `projects/439242279983/locations/us-central1/reasoningEngines/6797499191527473152`

```bash
# Test locally
agents-cli run "How many season ticket holders do the Portland Picklers have?"

# Deploy to Agent Runtime
agents-cli deploy
```
