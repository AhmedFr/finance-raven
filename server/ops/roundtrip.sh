#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo "usage: roundtrip.sh <compose project>" >&2
  exit 2
fi

cd "$(dirname "$0")/../.."
docker compose -p "$1" exec -T app sh -s <<'INNER'
set -eu
work="$(mktemp -d)"
trap 'psql "$DATABASE_URL" -qc "drop database if exists raven_restore" >/dev/null 2>&1 || true; rm -rf "$work"' EXIT

age-keygen -o "$work/identity.txt" >/dev/null 2>&1
recipient="$(age-keygen -y "$work/identity.txt")"

dump="$(BACKUP_AGE_RECIPIENT="$recipient" BACKUP_DIR="$work" /app/ops/backup.sh)"

psql "$DATABASE_URL" -qc "drop database if exists raven_restore" -c "create database raven_restore"
restore_url="${DATABASE_URL%/*}/raven_restore"
DATABASE_URL="$restore_url" /app/ops/restore.sh "$dump" "$work/identity.txt"

query="select coalesce((select revision::text || ':' || md5(data::text) from app_state where id = 'main'), 'none') || '|' || (select count(*) from users) || '|' || (select count(*) from transactions)"
source_fp="$(psql "$DATABASE_URL" -Atc "$query")"
restored_fp="$(psql "$restore_url" -Atc "$query")"

case "$source_fp" in
  none\|0\|*|"")
    echo "source instance has no state: import data first" >&2
    exit 1
    ;;
esac

echo "source:   $source_fp"
echo "restored: $restored_fp"
if [ "$source_fp" != "$restored_fp" ]; then
  echo "roundtrip mismatch" >&2
  exit 1
fi
echo "roundtrip ok"
INNER
