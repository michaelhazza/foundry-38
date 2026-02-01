#!/bin/bash
echo "=== Math.random() Detection ==="
FAILED=0
MATH_RANDOM=$(grep -r 'Math\.random()' server/ 2>/dev/null | wc -l)
if [ $MATH_RANDOM -gt 0 ]; then
  echo "[X] FAIL: Found $MATH_RANDOM Math.random() calls in server code"
  grep -rn 'Math\.random()' server/ 2>/dev/null | head -5
  FAILED=1
else
  echo "[OK] PASS - No Math.random() in server code"
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] No insecure random usage"
  exit 0
else
  echo "[X] Math.random() violations found"
  exit 1
fi
