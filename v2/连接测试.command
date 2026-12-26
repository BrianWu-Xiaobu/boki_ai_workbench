#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
url=http://127.0.0.1:4186/
if curl -fsS --noproxy '*' "$url" 2>/dev/null | grep -q 'DeepSeek 官方连接测试'; then
 open "$url"
 exit 0
fi
node tools/connection.cjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
open "$url"
wait "$pid"
