#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="firstargolisproject-338816"

echo "Creating Secret Manager secrets..."

create_secret_if_not_exists() {
  local secret_name="$1"
  if ! CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud secrets describe "${secret_name}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
    echo "Creating secret: ${secret_name}"
    CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud secrets create "${secret_name}" \
      --replication-policy="automatic" \
      --project="${PROJECT_ID}"
  else
    echo "Secret ${secret_name} already exists."
  fi
}

create_secret_if_not_exists "router-agent-endpoint"
create_secret_if_not_exists "nba-agent-endpoint"
create_secret_if_not_exists "fan-agent-endpoint"
create_secret_if_not_exists "gcp-project-id"

# Populate gcp-project-id secret version
echo -n "${PROJECT_ID}" | CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud secrets versions add gcp-project-id --data-file=- --project="${PROJECT_ID}" || true

echo "Secret Manager setup complete."
