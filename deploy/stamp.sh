#!/usr/bin/env bash
# Fills in the "Last updated ... approved by ..." line in every footer, just before the upload.
# The approver's name comes from GitHub's own approval record, so nobody types it by hand.
# If GitHub has no approval on record, the deploy stops.
set -euo pipefail
cd "$(dirname "$0")/../site"

approver="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/approvals" \
  --jq '[.[] | select(.state == "approved") | .user.login][0] // ""')"
if [[ ! "$approver" =~ ^[A-Za-z0-9-]+$ ]]; then
  echo "::error::Stopped. GitHub has no approval on record for this deploy. Nothing was uploaded."
  exit 1
fi

when="$(TZ=America/New_York date '+%B %-d, %Y, %-I:%M %p ET')"
version="${GITHUB_SHA:0:7}"
stamp="Last updated $when, approved by <a href=\"https://github.com/$approver\" style=\"margin:0\">$approver</a>, version <a href=\"https://github.com/$GITHUB_REPOSITORY/commit/$GITHUB_SHA\" style=\"margin:0\">$version</a>"

grep -rl -- '<!--stamp-->' . | while IFS= read -r file; do
  STAMP="$stamp" perl -0pi -e 's/<!--stamp-->.*?<!--\/stamp-->/$ENV{STAMP}/s' "$file"
  echo "Stamped $file"
done
echo "$when, approved by $approver, version $version"
