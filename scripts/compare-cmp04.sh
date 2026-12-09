#!/bin/sh
# Runs the CMP04 scenario three times per tool, rotating the tool order each round (PRD 9.3).
# MCP runs use TC19, the case CMP04 reuses. Run with the computer kept awake and on power.
set -u
cd "$(dirname "$0")/.."
run() {
  case "$1" in
    cypress)  npm run -s test:cypress >/dev/null 2>&1 ;;
    selenium) npm run -s test:selenium >/dev/null 2>&1 ;;
    mcp)      node scripts/run-mcp-case.mjs TC19 ;;
  esac
  rc=$?
  echo "$(date -u +%FT%TZ) round $2 $1 exit=$rc"
}
for order in "cypress selenium mcp" "selenium mcp cypress" "mcp cypress selenium"; do
  round=$((${round:-0} + 1))
  for tool in $order; do run "$tool" "$round"; done
done
