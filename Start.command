#!/bin/zsh
set -eu
cd -- "${0:A:h}"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
unset STEVE_DATA
export PORT=4378
if curl -fsS --max-time 2 "http://127.0.0.1:$PORT/api/account" 2>/dev/null | grep -q '"setup"'; then
  open "http://127.0.0.1:$PORT/maujadikaya/"
  exit 0
fi
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=24?0:1)'; then
  echo 'Use Node.js 24 or later to run Steve Connected.'
  exit 1
fi
echo 'Keep this window open while using Steve Connected. Press Ctrl+C to stop.'
exec node server.mjs --open
