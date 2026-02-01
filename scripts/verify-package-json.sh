#!/bin/bash
echo "=== Package.json Scripts Verification ==="
if [ ! -f "package.json" ]; then
  echo "[X] FAIL - package.json not found"
  exit 1
fi
echo "Checking for database migration scripts..."
if grep -q 'drizzle-kit' package.json; then
  if ! grep -q 'db:push.*--force\|drizzle.*push.*--force' package.json; then
    echo "[WARN] db:push script may need --force flag for Drizzle Kit"
  else
    echo "[OK] PASS - db:push has --force flag"
  fi
else
  echo "[OK] PASS - Drizzle Kit not used"
fi
echo "[OK] Package.json validation complete"
exit 0
