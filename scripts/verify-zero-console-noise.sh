#!/bin/bash
echo "=== Zero Console Noise Enforcement ==="
CONSOLE_VIOLATIONS=0
echo "Checking for console statements in production code..."
echo ""
echo -n "1. console.log in production code: "
CONSOLE_LOGS=$(grep -rn 'console\.log(' server/ 2>/dev/null | grep -v '^Binary' | grep -v '// @allow-console' | grep -v 'server/index.ts.*Server listening\|Environment:' | grep -v 'server/db/' | grep -v 'scripts/' | grep -v '\.test\.\|\.spec\.' | wc -l)
if [ "$CONSOLE_LOGS" -gt 0 ]; then
  echo "[WARN] Found $CONSOLE_LOGS console.log statements"
  CONSOLE_VIOLATIONS=$((CONSOLE_VIOLATIONS + CONSOLE_LOGS))
else
  echo "[OK] PASS"
fi
echo -n "2. console.error in production code: "
CONSOLE_ERRORS=$(grep -rn 'console\.error(' server/ 2>/dev/null | grep -v '^Binary' | grep -v '// @allow-console' | grep -v 'server/middleware/errorHandler.ts' | grep -v 'server/index.ts.*process\.on' | grep -v 'server/db/' | grep -v 'scripts/' | wc -l)
if [ "$CONSOLE_ERRORS" -gt 0 ]; then
  echo "[WARN] Found $CONSOLE_ERRORS console.error statements"
  CONSOLE_VIOLATIONS=$((CONSOLE_VIOLATIONS + CONSOLE_ERRORS))
else
  echo "[OK] PASS"
fi
if [ $CONSOLE_VIOLATIONS -gt 0 ]; then
  echo ""
  echo "[WARN] Found console statements (non-blocking)"
else
  echo ""
  echo "[OK] Zero console noise: PASSED"
fi
exit 0
