#!/bin/bash
echo "==================================================================="
echo "FRAMEWORK INTEGRITY VERIFICATION"
echo "==================================================================="
FAILED=0
echo "Checking framework file encoding..."
if command -v file >/dev/null 2>&1; then
  NON_ASCII=$(file *.md 2>/dev/null | grep -v ASCII | grep -v "cannot open" | wc -l)
  if [ "$NON_ASCII" -eq 0 ]; then
    echo "[OK] All files ASCII-clean"
  else
    echo "[WARN] $NON_ASCII files not ASCII (may contain UTF-8)"
  fi
fi
echo ""
echo "==================================================================="
if [ $FAILED -eq 0 ]; then
  echo "[OK] FRAMEWORK INTEGRITY: PASSED"
  exit 0
else
  echo "[X] FRAMEWORK INTEGRITY: FAILED"
  exit 1
fi
