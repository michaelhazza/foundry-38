#!/bin/bash
echo "=== Status Codes Verification ==="
echo "Checking for proper status code usage..."
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -q 'forgot.*password\|reset.*password\|change.*password' "$route_file" 2>/dev/null; then
    if grep -A 5 'forgot.*password\|reset.*password\|change.*password' "$route_file" | grep -q 'res\.json'; then
      echo "[WARN] $(basename $route_file) password endpoint returns 200, consider 204 No Content"
    fi
  fi
done
echo "[OK] Status code validation complete"
exit 0
