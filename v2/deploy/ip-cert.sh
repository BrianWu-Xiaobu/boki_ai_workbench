#!/usr/bin/env bash
# Called only for a public IPv4 with an IP certificate. First issuance is interactive.
set -euo pipefail
root=/opt/boki
cd "$(dirname "$0")"
site=$(sed -n 's/^SITE=//p' "$root/production.env")
[[ "$site" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || exit 1
certbot(){ docker run --rm -v "$root/certs:/etc/letsencrypt" -v "$root/challenges:/srv/challenges" "$@" ; }
if [[ ${1:-} == renew ]]; then
  certbot certbot/certbot:latest renew --non-interactive --quiet --webroot -w /srv/challenges
  export RELEASE="$(cat ../.release)"
  docker compose --env-file "$root/production.env" -f compose.yaml exec -T web caddy reload --force --config /etc/caddy/Caddyfile
  exit
fi
command -v systemctl >/dev/null
if [[ ! -s "$root/certs/live/$site/fullchain.pem" ]]; then
  printf '%s\n' '将通过 Let’s Encrypt 为本机公网 IP 申请证书，请由账号持有人阅读并处理服务条款。'
  helper=$(docker run -d --rm -p 80:80 -v "$root/challenges:/srv/challenges:ro" caddy:2.11.9-alpine caddy file-server --root /srv/challenges --listen :80)
  trap 'docker stop "$helper" >/dev/null 2>&1 || true' EXIT
  certbot -it certbot/certbot:latest certonly --preferred-profile shortlived --webroot -w /srv/challenges --cert-name "$site" --ip-address "$site"
  docker stop "$helper" >/dev/null
  trap - EXIT
fi
