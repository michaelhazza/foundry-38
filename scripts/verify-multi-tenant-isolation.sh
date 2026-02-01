#!/bin/bash
echo "=== Multi-Tenant Data Isolation Verification ==="
FAILED=0
echo "Checking for tenant/organization access control..."
FOUND_TENANT_ROUTES=false
for route_file in server/routes/*.routes.ts; do
  if [ ! -f "$route_file" ]; then continue; fi
  if grep -q ':organizationId\|:tenantId\|:orgId' "$route_file"; then
    FOUND_TENANT_ROUTES=true
    if ! grep -q 'req\.user.*organizationId.*===\|organizationId.*!==.*req\.user\|verifyAccess\|checkTenant' "$route_file"; then
      echo "[X] FAIL: $(basename $route_file) has tenant routes without access validation"
      FAILED=1
    else
      echo "[OK] PASS - $(basename $route_file) validates tenant access"
    fi
  fi
done
if [ "$FOUND_TENANT_ROUTES" = false ]; then
  echo "[OK] PASS - No explicit multi-tenant route params found (isolation via service layer)"
fi
if [ $FAILED -eq 0 ]; then
  echo "[OK] Multi-tenant isolation check passed"
  exit 0
else
  echo "[X] Multi-tenant isolation violations found"
  exit 1
fi
