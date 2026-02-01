#!/bin/bash
echo "=== Transaction Boundaries Verification ==="
FAILED=0
echo "Checking soft delete cascade operations..."
for service_file in server/services/*.service.ts; do
  if [ -f "$service_file" ]; then
    if grep -q 'deletedAt.*new Date()' "$service_file"; then
      DELETE_FUNC=$(grep -A 50 'delete.*function\|async.*delete' "$service_file" | head -n 50)
      UPDATE_COUNT=$(echo "$DELETE_FUNC" | grep -c '\.update(')
      if [ $UPDATE_COUNT -gt 1 ]; then
        if ! echo "$DELETE_FUNC" | grep -q 'db\.transaction\|trx'; then
          echo "[X] FAIL: $(basename $service_file) has $UPDATE_COUNT soft delete updates without transaction"
          FAILED=1
        fi
      fi
    fi
  fi
done
if [ $FAILED -eq 0 ]; then
  echo "[OK] PASS - Soft delete cascades use transactions or not applicable"
  exit 0
else
  echo "[X] Transaction boundary violations found"
  exit 1
fi
