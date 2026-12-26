#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
[[ "$(id -u)" == 0 ]] || { echo '请在目标 Linux 服务器用 sudo 执行'; exit 1; }
docker compose version >/dev/null
docker info >/dev/null
root=/opt/boki
install -d -m 700 "$root" "$root/secret"
install -d -o 1000 -g 1000 -m 700 "$root/state"
if [[ ! -f "$root/production.env" ]]; then
  read -rp '域名或固定公网 IPv4（不含 https://） ' site
  base=https://api.deepseek.com
  model=deepseek-flash
  mode=Caddyfile
  if [[ "$site" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    mode=Caddyfile.ip
  elif ! [[ "$site" =~ ^[a-z0-9][a-z0-9.-]*\.[a-z]+$ ]]; then
    echo '站点格式错误'; exit 1
  fi
  printf 'SITE=%s\nMODEL_BASE_URL=%s\nMODEL_NAME=%s\n' "$site" "$base" "$model" > "$root/production.env"
  printf 'CADDY_FILE=%s\n' "$mode" >> "$root/production.env"
fi
if ! grep -Fqx 'MODEL_BASE_URL=https://api.deepseek.com' "$root/production.env" || ! grep -Fqx 'MODEL_NAME=deepseek-flash' "$root/production.env"; then
  echo '已有其他模型配置，请核对服务商和密钥后再部署。'; exit 1
fi
unset MODEL_BASE_URL MODEL_NAME
install -d -m 700 "$root/certs" "$root/challenges"
if [[ ! -s "$root/secret/deepseek" ]]; then
  read -rsp 'DeepSeek 官方 API Key（隐藏输入） ' key; printf '\n'
  [[ -n "$key" ]] || exit 1
  printf '%s' "$key" > "$root/secret/deepseek"
  unset key
fi
chown 1000:1000 "$root/secret/deepseek"
chmod 400 "$root/secret/deepseek"
export RELEASE="$(date -u +%Y%m%d%H%M%S)"
compose(){ docker compose --env-file "$root/production.env" -f deploy/compose.yaml "$@"; }
compose config -q
compose build app
compose run --rm --no-deps app node cloud/smoke.cjs
if grep -qx 'CADDY_FILE=Caddyfile.ip' "$root/production.env"; then
  bash deploy/ip-cert.sh
fi
compose run --rm --no-deps web caddy validate --config /etc/caddy/Caddyfile
old=$(readlink -f "$root/current" || true)
rollback(){
  echo '新版未通过健康检查。'
  if [[ -f "$old/deploy/compose.yaml" && -f "$old/.release" ]]; then
    RELEASE=$(cat "$old/.release")
    docker compose --env-file "$root/production.env" -f "$old/deploy/compose.yaml" up -d --no-build --wait
  fi
  exit 1
}
compose up -d --wait --wait-timeout 120 || rollback
site=$(sed -n 's/^SITE=//p' "$root/production.env")
curl -fsS --connect-timeout 5 --max-time 10 --retry 5 --retry-all-errors "https://$site/healthz" || rollback
curl -fsS --max-time 15 "https://$site/" | grep -q 'id="signin"' || rollback
printf '%s\n' "$RELEASE" > .release
ln -sfn "$PWD" "$root/current"
if grep -qx 'CADDY_FILE=Caddyfile.ip' "$root/production.env"; then
  install -m 644 deploy/boki-renew.{service,timer} /etc/systemd/system/
  systemctl daemon-reload
  systemctl enable --now boki-renew.timer
fi
if [[ ! -f "$root/secret/invites.csv" ]]; then
  compose exec -T app node cloud/admin.cjs issue 100 > "$root/secret/invites.tmp"
  mv "$root/secret/invites.tmp" "$root/secret/invites.csv"
fi
echo "HTTPS 检查通过 https://$site/ 。邀请码清单仅保存在服务器 /opt/boki/secret/invites.csv"
