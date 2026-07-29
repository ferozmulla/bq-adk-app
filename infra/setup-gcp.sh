#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="firstargolisproject-338816"

echo "Enabling GCP APIs for project ${PROJECT_ID}..."
CLOUDSDK_METRICS_ENVIRONMENT=datacloud.jetski gcloud services enable \
  aiplatform.googleapis.com \
  bigquery.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  cloudtrace.googleapis.com \
  --project="${PROJECT_ID}"

echo "APIs enabled successfully."
