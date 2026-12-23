#!/bin/zsh
cd "${0:A:h}"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
export NODE_PATH="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules${NODE_PATH:+:$NODE_PATH}"
if ! node -e 'require("playwright");require.resolve("pdfjs-dist/legacy/build/pdf.mjs")' 2>/dev/null; then
  npm install || exit 1
fi
if ! curl -fsS http://127.0.0.1:4178/api/health 2>/dev/null | grep -q boki-local; then
  (sleep 1; open http://127.0.0.1:4178/) &
  exec node demo/server.cjs
fi
open http://127.0.0.1:4178/
