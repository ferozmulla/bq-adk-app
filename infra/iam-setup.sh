#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="firstargolisproject-338816"

echo "Creating service accounts for ADK Data Agents..."

create_sa_if_not_exists() {
  local sa_name="$1"
  local display_name="$2"
  if ! CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud iam service-accounts describe "${sa_name}@${PROJECT_ID}.iam.gserviceaccount.com" --project="${PROJECT_ID}" >/dev/null 2>&1; then
    echo "Creating service account: ${sa_name}"
    CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud iam service-accounts create "${sa_name}" \
      --display-name="${display_name}" \
      --project="${PROJECT_ID}"
  else
    echo "Service account ${sa_name} already exists."
  fi
}

create_sa_if_not_exists "nba-agent-sa" "NBA Stats Agent Service Account"
create_sa_if_not_exists "fan-agent-sa" "Fan Engagement Agent Service Account"
create_sa_if_not_exists "router-agent-sa" "Router Agent Service Account"
create_sa_if_not_exists "frontend-sa" "Frontend Cloud Run Service Account"
create_sa_if_not_exists "cloudbuild-sa" "Cloud Build CI/CD Service Account"

echo "Binding IAM roles..."

# NBA Agent SA
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:nba-agent-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/bigquery.jobUser"

CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:nba-agent-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

# Fan Agent SA
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:fan-agent-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/bigquery.jobUser"

CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:fan-agent-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

# Router Agent SA
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:router-agent-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/aiplatform.user"

# Frontend SA
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:frontend-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Cloud Build SA
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:cloudbuild-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.developer"

CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:cloudbuild-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

# Dataset-level viewer permissions
echo "Binding dataset-level permissions..."
python3 "$(dirname "$0")/update_dataset_acls.py"

echo "IAM setup complete."
