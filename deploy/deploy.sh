#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
[ -f deploy/target.env ] && . ./deploy/target.env
: "${DEPLOY_HOST:?DEPLOY_HOST is required, for example user@server, in deploy/target.env}"
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "commit your changes first" >&2; exit 1; }
RELEASE="finance-raven/releases/$(date +%Y%m%d-%H%M%S)"
VERSION="$(git rev-parse --short HEAD)"
git archive HEAD | ssh "$DEPLOY_HOST" "mkdir -p $RELEASE && tar -x -C $RELEASE"
ssh "$DEPLOY_HOST" "cd $RELEASE/deploy && export APP_VERSION=$VERSION && sudo --preserve-env=APP_VERSION docker compose --env-file ../../../production.env build web && if sudo docker inspect finance-raven-postgres-1 >/dev/null 2>&1; then sudo /usr/local/bin/backup-finance-raven.sh; fi && sudo docker compose --env-file ../../../production.env up -d --wait"
SITE="https://$(ssh "$DEPLOY_HOST" "grep '^SITE_HOST=' finance-raven/production.env | cut -d= -f2")"
curl -fsS --retry 12 --retry-delay 5 --retry-all-errors -o /dev/null -w "$SITE : %{http_code}\n" "$SITE/api/health"
