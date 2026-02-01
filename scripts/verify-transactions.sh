#!/bin/bash
echo "=== Transaction Usage Verification ==="
FAILED=0
echo "Checking registration functions for transactions..."
for service_file in server/services/*.service.ts; do
  if [ ! -f "$service_file" ]; then continue; fi
  if grep -q 'async.*register\|async.*signup\|async.*createUser' "$service_file" 2>/dev/null; then
    FUNC_CONTENT=$(grep -A 30 'async.*register\|async.*signup\|async.*createUser' "$service_file" | head -n 30)
    INSERT_COUNT=$(echo "$FUNC_CONTENT" | grep -c '\.insert(\|\.create(')
    if [ $INSERT_COUNT -gt 1 ]; then
      if ! echo "$FUNC_CONTENT" | grep -q 'db\.transaction\|trx\|transaction'; then
        echo "[X] FAIL: $(basename $service_file) has registration with $INSERT_COUNT inserts without transaction"
        FAILED=1
      else
        echo "[OK] PASS - $(basename $service_file) registration uses transaction"
      fi
    fi
  fi
done
echo "Checking delete functions for transactions..."
for service_file in server/services/*.service.ts; do
  if [ ! -f "$service_file" ]; then continue; fi
  if grep -q 'async.*delete' "$service_file" 2>/dev/null; then
    FUNC_CONTENT=$(grep -A 30 'async.*delete' "$service_file" | head -n 30)
    DELETE_COUNT=$(echo "$FUNC_CONTENT" | grep -c '\.delete(\|\.remove(')
    if [ $DELETE_COUNT -gt 1 ]; then
      if ! echo "$FUNC_CONTENT" | grep -q 'db\.transaction\|trx\|transaction'; then
        echo "[X] FAIL: $(basename $service_file) has cascade delete with $DELETE_COUNT deletes without transaction"
        FAILED=1
      else
        echo "[OK] PASS - $(basename $service_file) cascade delete uses transaction"
      fi
    fi
  fi
done
if [ $FAILED -eq 0 ]; then
  echo "[OK] Critical transactions present or not needed"
  exit 0
else
  echo "[X] Transaction violations found"
  exit 1
fi
