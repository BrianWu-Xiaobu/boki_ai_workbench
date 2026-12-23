#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
address="http://127.0.0.1:4173/"
if curl -fsS --max-time 2 "$address" 2>/dev/null | grep -q "BOKI AI"; then
  open "$address"
  exit
fi
if ! command -v node >/dev/null; then
  open "$PWD/index.html"
  exit
fi
export PORT=4173
node server.cjs &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
for trial in {1..40}; do
  if curl -fsS --max-time 1 "$address" 2>/dev/null | grep -q "BOKI AI"; then
    open "$address"
    echo '本地预览已开启。关闭终端窗口或按 Control + C 可停止服务。'
    wait "$pid"
    exit
  fi
  sleep 0.15
done
open "$PWD/index.html"
