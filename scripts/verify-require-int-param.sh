#!/bin/bash
echo "=== RequireIntParam Usage Verification ==="
FAILED=0
DIRECT_PARSEINT=$(grep -r 'parseInt(req\.params\.' server/routes/ 2>/dev/null | wc -l)
if [ $DIRECT_PARSEINT -gt 0 ]; then
  echo "[WARN] Found $DIRECT_PARSEINT direct parseInt(req.params.*) calls"
else
  echo "[OK] PASS - No direct parseInt usage found"
fi
if grep -rq 'requireIntParam' server/routes/ 2>/dev/null; then
  if [ ! -f "server/lib/validation.ts" ] || ! grep -q 'requireIntParam' server/lib/validation.ts; then
    echo "[X] FAIL: requireIntParam used but not found in server/lib/validation.ts"
    FAILED=1
  else
    echo "[OK] PASS - requireIntParam utility exists"
  fi
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] RequireIntParam check passed"
  exit 0
else
  echo "[X] RequireIntParam violations found"
  exit 1
fi
