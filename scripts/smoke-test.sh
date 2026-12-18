#!/usr/bin/env bash
# Smoke test for a running copy of the site.
#
# Usage: scripts/smoke-test.sh <base-url>
#   e.g. scripts/smoke-test.sh https://preview.zerodriftcloud.com
#
# Checks the pages and files a visitor relies on, that every in-page link
# points at a section that exists, and that the contact API is up. The
# contact check sends a deliberately invalid request, so it never sends email.

set -uo pipefail

base_url="${1:-}"
if [[ -z "$base_url" ]]; then
  echo "Usage: $0 <base-url>" >&2
  exit 2
fi
base_url="${base_url%/}"
booking_url="https://cal.com/clyon"
linkedin_url="https://www.linkedin.com/in/chadlyon"
contact_email="clyon@zerodriftcloud.com"

failures=0
pass() { echo "PASS  $*"; }
fail() { echo "FAIL  $*"; failures=$((failures + 1)); }

curl_opts=(--silent --show-error --max-time 15 --retry 2 --retry-delay 2)

# check_get <path> <expected content-type prefix> [required text]
check_get() {
  local path="$1" type="$2" text="${3:-}" tmp status ctype
  tmp="$(mktemp)"
  read -r status ctype < <(curl "${curl_opts[@]}" -o "$tmp" \
    -w '%{http_code} %{content_type}\n' "$base_url$path" || echo "000 none")
  if [[ "$status" != "200" ]]; then
    fail "GET $path returned HTTP $status"
  elif [[ "$ctype" != "$type"* ]]; then
    fail "GET $path returned content type '$ctype', expected '$type'"
  elif [[ -n "$text" ]] && ! grep -qF -- "$text" "$tmp"; then
    fail "GET $path did not contain '$text'"
  else
    pass "GET $path ($status, $ctype)"
  fi
  rm -f "$tmp"
}

echo "Smoke testing $base_url"

# Home page and its content.
home="$(mktemp)"
home_status="$(curl "${curl_opts[@]}" -o "$home" -w '%{http_code}' "$base_url/" || echo 000)"
if [[ "$home_status" == "200" ]] && grep -qF "Zero Drift Cloud" "$home"; then
  pass "GET / (200, contains 'Zero Drift Cloud')"

  for section in services impact about engagement contact; do
    if grep -qF "id=\"$section\"" "$home"; then
      pass "Home page has section #$section"
    else
      fail "Home page is missing section #$section"
    fi
  done

  # Every in-page link must point at an element that exists.
  for anchor in $(grep -oE 'href="#[^"]+"' "$home" | sed -E 's/href="#([^"]+)"/\1/' | sort -u); do
    if grep -qF "id=\"$anchor\"" "$home"; then
      pass "In-page link #$anchor has a target"
    else
      fail "In-page link #$anchor has no target"
    fi
  done

  # The booking button must point at the real scheduling page.
  if grep -qF "href=\"$booking_url\"" "$home"; then
    pass "Booking link points at $booking_url"
  else
    fail "Home page has no booking link to $booking_url"
  fi

  # The LinkedIn link must point at Chad's profile, not the LinkedIn home page.
  if grep -qF "href=\"$linkedin_url\"" "$home"; then
    pass "LinkedIn link points at $linkedin_url"
  else
    fail "Home page has no LinkedIn link to $linkedin_url"
  fi

  # The contact email must reach the browser as React rendered it. Cloudflare
  # Email Address Obfuscation rewrites it into a __cf_email__ element, which
  # breaks hydration (React error #418).
  if grep -qF "href=\"mailto:$contact_email\"" "$home" && ! grep -qF "__cf_email__" "$home"; then
    pass "Contact email is a plain mailto:$contact_email link"
  else
    fail "Contact email is missing or obfuscated; check Cloudflare Email Address Obfuscation"
  fi
else
  fail "GET / returned HTTP $home_status or lacked 'Zero Drift Cloud'"
fi
rm -f "$home"

# Security headers set in next.config.ts, and no framework banner.
headers="$(curl "${curl_opts[@]}" -o /dev/null -D - "$base_url/" | tr -d '\r' | tr '[:upper:]' '[:lower:]' || true)"
for header in content-security-policy strict-transport-security x-frame-options \
  x-content-type-options referrer-policy permissions-policy; do
  if grep -q "^$header: " <<<"$headers"; then
    pass "GET / sends $header"
  else
    fail "GET / is missing the $header header"
  fi
done
if grep -q "^content-security-policy: .*frame-ancestors 'none'" <<<"$headers"; then
  pass "Content-Security-Policy blocks framing"
else
  fail "Content-Security-Policy does not include frame-ancestors 'none'"
fi
# Cloudflare Web Analytics loads its beacon from one host and reports to another.
if grep -q "^content-security-policy: .*script-src [^;]*https://static\.cloudflareinsights\.com" <<<"$headers" &&
  grep -q "^content-security-policy: .*connect-src [^;]*https://cloudflareinsights\.com" <<<"$headers"; then
  pass "Content-Security-Policy allows Cloudflare Web Analytics"
else
  fail "Content-Security-Policy does not allow Cloudflare Web Analytics"
fi
if grep -q "^x-powered-by: " <<<"$headers"; then
  fail "GET / still sends x-powered-by"
else
  pass "GET / does not send x-powered-by"
fi

# Static files linked from the page or used by crawlers and social cards.
check_get /Zero_Drift_Cloud_Consulting_Capability_Sheet.pdf application/pdf
check_get /og-preview.png image/png
check_get /favicon.svg image/svg+xml
check_get /site.webmanifest application/manifest+json '"start_url"'
check_get /logo.svg image/svg+xml
check_get /robots.txt text/plain "Sitemap:"
check_get /sitemap.xml application/xml "zerodriftcloud.com"

# A missing page should be a 404, not an error or a blank 200.
nf_status="$(curl "${curl_opts[@]}" -o /dev/null -w '%{http_code}' "$base_url/smoke-test-missing-page" || echo 000)"
if [[ "$nf_status" == "404" ]]; then
  pass "GET /smoke-test-missing-page returned 404"
else
  fail "GET /smoke-test-missing-page returned HTTP $nf_status, expected 404"
fi

# Contact API: an empty submission must be rejected by validation (400),
# which proves the route is running without sending any email.
contact="$(mktemp)"
contact_status="$(curl "${curl_opts[@]}" -o "$contact" -w '%{http_code}' \
  -X POST -H 'Content-Type: application/json' -d '{}' "$base_url/api/contact" || echo 000)"
if [[ "$contact_status" == "400" ]] && grep -qF '"error"' "$contact"; then
  pass "POST /api/contact rejects an empty submission (400)"
else
  fail "POST /api/contact with an empty submission returned HTTP $contact_status, expected 400"
fi
rm -f "$contact"

echo
if (( failures > 0 )); then
  echo "$failures check(s) failed against $base_url"
  exit 1
fi
echo "All checks passed against $base_url"
