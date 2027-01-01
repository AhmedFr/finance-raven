#!/bin/sh
set -eu
umask 077
DIR=/var/backups/finance-raven
mkdir -p "$DIR"
FILE="$DIR/finance-raven-day-$(date +%d).dump"
docker exec finance-raven-postgres-1 pg_dump -U raven -Fc raven > "$FILE.part"
mv "$FILE.part" "$FILE"
