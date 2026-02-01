#!/bin/bash
echo "=== ErrorBoundary Verification ==="
FAILED=0
if [ ! -f "client/src/components/ErrorBoundary.tsx" ]; then
  echo "[WARN] ErrorBoundary.tsx component not found"
else
  echo "[OK] PASS - ErrorBoundary component exists"
  if ! grep -q 'componentDidCatch' client/src/components/ErrorBoundary.tsx; then
    echo "[X] FAIL: ErrorBoundary missing componentDidCatch"
    FAILED=1
  else
    echo "[OK] PASS - ErrorBoundary has componentDidCatch"
  fi
  if ! grep -q 'ErrorBoundary' client/src/main.tsx 2>/dev/null && ! grep -q 'ErrorBoundary' client/src/App.tsx 2>/dev/null; then
    echo "[WARN] ErrorBoundary not used in main.tsx or App.tsx"
  else
    echo "[OK] PASS - ErrorBoundary is used"
  fi
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] ErrorBoundary check passed"
  exit 0
else
  echo "[X] ErrorBoundary violations found"
  exit 1
fi
