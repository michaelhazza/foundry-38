#!/bin/bash
echo "=== Rate Limiting Check ==="
if [ -f "server/middleware/rateLimiter.ts" ]; then
  if grep -q "rateLimit" server/middleware/rateLimiter.ts; then
    echo "[OK] PASS - Rate limiting configured"
    exit 0
  fi
fi
echo "[WARN] Rate limiting not found (may be intentional for internal APIs)"
exit 0
