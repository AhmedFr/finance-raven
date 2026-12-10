#!/bin/sh
set -eu
# shellcheck disable=SC3040
(set -o pipefail) 2>/dev/null && set -o pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"
: "${BACKUP_AGE_RECIPIENT:?BACKUP_AGE_RECIPIENT is required (age public key, starts with age1)}"
BACKUP_DIR="${BACKUP_DIR:-/backups}"

mkdir -p "$BACKUP_DIR"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
target="$BACKUP_DIR/finance-raven-$stamp.dump.age"

trap 'rm -f "$target"' EXIT
pg_dump --format=custom --no-owner "$DATABASE_URL" | age -r "$BACKUP_AGE_RECIPIENT" > "$target"
[ -s "$target" ] || { echo "backup is empty" >&2; exit 1; }
trap - EXIT
echo "$target"
