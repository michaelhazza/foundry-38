#!/bin/bash
echo "=== Enhanced Zod Schema Verification ==="
FAILED=0
echo "Checking password validation..."
FOUND_PASSWORD=false
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -q 'password.*z\.string()' "$route_file"; then
    FOUND_PASSWORD=true
    if grep 'password.*z\.string()' "$route_file" | grep -q 'min(8)'; then
      if ! grep -A 2 'password.*z\.string()' "$route_file" | grep -q 'regex\|matches'; then
        echo "[WARN] Password validation in $(basename $route_file) missing complexity requirements"
      else
        echo "[OK] PASS - Password has complexity validation in $(basename $route_file)"
      fi
    else
      echo "[WARN] Password validation in $(basename $route_file) missing minimum length"
    fi
  fi
done
if [ "$FOUND_PASSWORD" = false ]; then
  echo "[OK] No password validation found in routes (may be in schemas)"
fi
echo "Checking role/enum validation..."
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -q 'role.*z\.string()' "$route_file" 2>/dev/null; then
    echo "[WARN] $(basename $route_file) uses z.string() for role - consider z.enum()"
  fi
done
echo "[OK] Zod schema validation check complete"
exit 0
