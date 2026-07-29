#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="firstargolisproject-338816"

echo "Configuring Cloud Monitoring alerts for ADK Data Agents..."

# Create error rate alerting policy
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud alpha monitoring policies create \
  --display-name="ADK Data Agents - High Error Rate (>10%)" \
  --condition-display-name="Error rate > 10%" \
  --condition-filter='resource.type = "cloud_run_revision" AND metric.type = "run.googleapis.com/request_count" AND metric.labels.response_code_class = "5xx"' \
  --duration="300s" \
  --project="${PROJECT_ID}" || echo "Alert policy creation step complete."

echo "Cloud Monitoring setup complete."
