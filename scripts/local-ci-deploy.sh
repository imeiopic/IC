#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-calcium-channel-489906-m2}"
NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=8192}"
export NODE_OPTIONS

cd "$(dirname "$0")/.."

npm ci
npm run ci:build
npx firebase use "$PROJECT_ID"
npx firebase deploy --only hosting --project "$PROJECT_ID"
