#!/bin/sh
set -eu
# shellcheck disable=SC3040
(set -o pipefail) 2>/dev/null && set -o pipefail

usage() {
  echo "usage: restore.sh <backup.dump.age> <age-identity-file>" >&2
  echo "       restore.sh -    (reads an already decrypted dump from stdin)" >&2
  exit 2
}

[ "$#" -ge 1 ] || usage
: "${DATABASE_URL:?DATABASE_URL is required}"

if [ "$#" -eq 1 ] && [ "$1" = "-" ]; then
  pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL"
  echo "restored from stdin"
  exit 0
fi

[ "$#" -eq 2 ] || usage
file="$1"
identity="$2"
[ -f "$file" ] || { echo "backup not found: $file" >&2; exit 1; }
[ -f "$identity" ] || { echo "identity not found: $identity" >&2; exit 1; }

age -d -i "$identity" "$file" | pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL"
echo "restored $file"
