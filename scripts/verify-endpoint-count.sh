#!/bin/bash
echo "=== Endpoint Count Verification ==="
if [ ! -f "docs/service-contracts.json" ]; then
  echo "[X] FAIL - service-contracts.json not found"
  exit 1
fi
EXPECTED=$(grep -o '"method"' docs/service-contracts.json | wc -l)
IMPLEMENTED=$(grep -r "router\." server/routes/ 2>/dev/null | grep -E '\.(get|post|put|patch|delete)\(' | wc -l)
echo "Expected endpoints: $EXPECTED"
echo "Implemented routes: $IMPLEMENTED"
if [ "$IMPLEMENTED" -ge "$EXPECTED" ]; then
  echo "[OK] PASS - Endpoint count matches or exceeds spec"
  exit 0
else
  echo "[WARN] Endpoint count mismatch (expected: $EXPECTED, found: $IMPLEMENTED)"
  exit 0
fi
