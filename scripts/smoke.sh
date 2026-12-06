#!/usr/bin/env bash
# Post-deploy smoke test: pnpm smoke [base-url]
# Fails if production does not serve both locales, a real 404, and the security
# headers. Retries while a new custom domain or certificate is still propagating.
set -euo pipefail

base="${1:-https://fguinez.cl}"
attempts="${SMOKE_ATTEMPTS:-10}"
delay="${SMOKE_DELAY:-30}"
# A rollback may serve a version built before the permanent redirects (docs/adr/0018).
redirect_status="${SMOKE_REDIRECT_STATUS:-301}"

status() { curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$1"; }

check() {
  [[ "$(status "$base/")" == 200 ]] || { echo "GET / is not 200"; return 1; }
  [[ "$(status "$base/en/")" == 200 ]] || { echo "GET /en/ is not 200"; return 1; }
  [[ "$(status "$base/smoke-test-missing-page/")" == 404 ]] || { echo "unknown path is not 404"; return 1; }
  [[ "$(status "$base/en")" =~ ^($redirect_status)$ ]] || { echo "GET /en is not a $redirect_status redirect"; return 1; }
  local headers
  headers="$(curl -sS -D - -o /dev/null --max-time 15 "$base/")"
  grep -qi '^content-security-policy:' <<<"$headers" || { echo "missing Content-Security-Policy"; return 1; }
  grep -qi '^strict-transport-security: max-age=63072000' <<<"$headers" || { echo "missing HSTS"; return 1; }
}

for ((i = 1; i <= attempts; i++)); do
  if check; then
    echo "Smoke test passed against $base"
    host="${base#https://}"
    www="$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 15 "https://www.$host/" || true)"
    # The www redirect lives in a zone rule (docs/adr/0006), so drift warns instead of failing.
    [[ "$www" == "301 $base/" ]] || echo "::warning::www.$host answered '$www', expected a 301 to $base/"
    # Renewing security.txt is a manual chore, so a near Expires warns instead of failing.
    expires="$(curl -sS --max-time 15 "$base/.well-known/security.txt" | sed -n 's/^Expires: *//p' || true)"
    expires_at="$(date -u -d "$expires" +%s 2>/dev/null || echo 0)"
    ((expires_at > $(date -u +%s) + 30 * 86400)) ||
      echo "::warning::security.txt Expires '$expires' is past or within 30 days; renew public/.well-known/security.txt"
    exit 0
  fi
  echo "Attempt $i/$attempts failed; retrying in ${delay}s"
  sleep "$delay"
done

echo "::error::Smoke test failed against $base"
exit 1
