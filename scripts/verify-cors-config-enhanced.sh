#!/bin/bash
echo "=== Enhanced CORS Configuration Verification ==="
if [ ! -f "server/index.ts" ]; then
  echo "[X] FAIL - server/index.ts not found"
  exit 1
fi
if grep -q 'cors(' server/index.ts; then
  if ! grep -A 3 'cors(' server/index.ts | grep -q 'origin:'; then
    echo "[WARN] CORS may be using wildcard (no explicit origin restriction)"
  else
    echo "[OK] PASS - CORS has origin configuration"
  fi
else
  echo "[OK] PASS - CORS not used (may be behind proxy)"
fi
exit 0
