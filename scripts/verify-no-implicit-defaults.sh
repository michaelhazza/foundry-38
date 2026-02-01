#!/bin/bash
echo "=== No Implicit Defaults Enforcement ==="
FAILED=0
VIOLATIONS=0
echo "Checking for implicit defaults in server code..."
echo ""
echo -n "1. Environment variable defaults: "
ENV_DEFAULTS=$(grep -rn 'process\.env\.[A-Z_]* *|| *' server/ 2>/dev/null | grep -v '^Binary' | grep -v '// @allow-default' | grep -v 'server/db/seed' | grep -v 'scripts/' | wc -l)
if [ "$ENV_DEFAULTS" -gt 0 ]; then
  echo "[WARN] Found $ENV_DEFAULTS implicit env defaults"
  VIOLATIONS=$((VIOLATIONS + 1))
else
  echo "[OK] PASS"
fi
echo -n "2. Nullish coalescing defaults: "
NULL_DEFAULTS=$(grep -rn '?? *[0-9]' server/ 2>/dev/null | grep -v '^Binary' | grep -v '// @allow-default' | grep -v 'server/db/seed' | grep -v 'scripts/' | wc -l)
if [ "$NULL_DEFAULTS" -gt 0 ]; then
  echo "[WARN] Found $NULL_DEFAULTS nullish coalescing defaults"
  VIOLATIONS=$((VIOLATIONS + 1))
else
  echo "[OK] PASS"
fi
if [ $VIOLATIONS -gt 0 ]; then
  echo ""
  echo "[WARN] Found implicit defaults (non-blocking)"
else
  echo ""
  echo "[OK] No implicit defaults enforcement: PASSED"
fi
exit 0
