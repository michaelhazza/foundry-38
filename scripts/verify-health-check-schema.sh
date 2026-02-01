#!/bin/bash
echo "=== Health Check Schema Verification ==="
if [ ! -f "server/index.ts" ]; then
  echo "[WARN] server/index.ts not found"
  exit 0
fi
if grep -q '/health\|/healthz\|/api/health' server/index.ts; then
  echo "Checking health check response format..."
  if ! grep -A 10 '/health\|/healthz\|/api/health' server/index.ts | grep -q 'version:\|status:'; then
    echo "[WARN] Health check may be missing version or status field"
  else
    echo "[OK] PASS - Health check has version/status fields"
  fi
else
  echo "[OK] PASS - No health check endpoint (may not be needed)"
fi
exit 0
