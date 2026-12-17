#!/usr/bin/env bash
set -euo pipefail

RUN_ID="${1:-}"
FORMAT="${2:-stills}"

if [ -z "$RUN_ID" ]; then
  echo "Usage: ./scripts/cloud-render.sh <runId> [stills|video|both]"
  exit 1
fi

# Validate locally first (fast, zero deps)
node .agent/skills/carousels/engine/scripts/validate-plan.mjs \
  --runs-dir ./carousels \
  --run "$RUN_ID"

# Commit & push latest plan/templates
git add -A
if ! git diff --cached --quiet; then
  git commit -m "chore(carousel): update $RUN_ID"
fi
git push

# Trigger GitHub Actions workflow
gh workflow run render-carousel.yml -f "runId=$RUN_ID" -f "format=$FORMAT"

# Wait for the new run to register, then watch it
sleep 4
WF_RUN_ID="$(gh run list --workflow=render-carousel.yml --limit 1 --json databaseId --jq '.[0].databaseId')"
echo "Watching GitHub Actions run $WF_RUN_ID..."
gh run watch "$WF_RUN_ID" --exit-status

# Download artifact into ./output/<runId>/
mkdir -p "./output/$RUN_ID"
gh run download "$WF_RUN_ID" -n "carousel-$RUN_ID" -D "./output/$RUN_ID"
echo "Done! Output saved in ./output/$RUN_ID/"
ls -la "./output/$RUN_ID"
