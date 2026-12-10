#!/bin/sh
set -eu
# shellcheck disable=SC3040
(set -o pipefail) 2>/dev/null && set -o pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: restore.sh <backup.dump.age> <age-identity-file>" >&2
  exit 2
fi
: "${DATABASE_URL:?DATABASE_URL is required}"

file="$1"
identity="$2"
[ -f "$file" ] || { echo "backup not found: $file" >&2; exit 1; }
[ -f "$identity" ] || { echo "identity not found: $identity" >&2; exit 1; }

age -d -i "$identity" "$file" | pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL"
echo "restored $file"
