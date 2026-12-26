#!/usr/bin/env bash
# Read-only inventory. Do not output service configs, credentials, or site names.
set -u
printf 'System: '; ( . /etc/os-release; echo "${PRETTY_NAME:-Linux}" )
uname -m
df -hP / /opt 2>/dev/null | head -3
free -m | head -2
for tool in docker node npm nginx certbot systemctl; do
  command -v "$tool" || true
done
for path in /opt/boki /www/server/nginx/sbin/nginx /www/server/panel/vhost/nginx /root/.acme.sh/acme.sh; do
  if [[ -e "$path" ]]; then printf 'Present: %s\n' "$path"; fi
done
if command -v ss >/dev/null; then
  ss -lntp | awk '$4 ~ /:(80|443|8080|18443|18080)$/ {print $4,$6}'
fi
if command -v docker >/dev/null; then
  docker version --format '{{.Server.Version}}'
  docker compose version
fi
