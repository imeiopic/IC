#!/usr/bin/env bash
set -euo pipefail

PROJECT_IDS="${PROJECT_IDS:-${PROJECT_ID:-iopic-vre}}"
NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=8192}"
export NODE_OPTIONS

cd "$(dirname "$0")/.."

npm run ci:build

IFS=',' read -ra PROJECT_LIST <<< "$PROJECT_IDS"

for PROJECT_ID in "${PROJECT_LIST[@]}"; do
  PROJECT_ID="${PROJECT_ID//[[:space:]]/}"
  if [[ -z "$PROJECT_ID" ]]; then
    continue
  fi

  echo "Deploying Hosting to Firebase project: $PROJECT_ID"
  npx firebase deploy --only hosting --project "$PROJECT_ID"
done
