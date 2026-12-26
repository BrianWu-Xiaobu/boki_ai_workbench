#!/usr/bin/env bash
set -euo pipefail
out="${1:?请指定压缩包保存路径}"
case "$out" in /*) ;; *) out="$PWD/$out";; esac
cd "$(dirname "$0")/.."
export COPYFILE_DISABLE=1
tar -czf "$out" Dockerfile .dockerignore package.json package-lock.json index.html login.html \
  app.js data.js flow.js login.js original-report.js pilot.js reader.js report.js viewer.js \
  original.css pilot.css style.css assets/*.woff2 assets/*.png assets/*.svg assets/*.js assets/LICENSE-lucide.txt \
  lib/report.cjs lib/sources.cjs cloud/{server,admin,store,queue,parse,ai,smoke}.cjs \
  deploy/{launch.sh,Caddyfile,Caddyfile.ip,ip-cert.sh,boki-renew.service,boki-renew.timer,compose.yaml,README.md}
