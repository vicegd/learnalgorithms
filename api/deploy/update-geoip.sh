#!/bin/sh
# Downloads the free DB-IP "IP to Country Lite" table (CC BY 4.0, updated monthly)
# into the API data volume, then restarts the API so it loads it. Run it on the VPS
# from api/ once a month (for example, from cron):
#
#   sh deploy/update-geoip.sh
#
# The API only keeps the two-letter country of each visit; IP addresses are never stored.
set -eu
month=$(date -u +%Y-%m)
url="https://download.db-ip.com/free/dbip-country-lite-${month}.csv.gz"
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
if ! curl -fsSL "$url" -o "$tmp"; then
  # At the start of a month the new file may not be published yet: use the previous one.
  month=$(date -u -d "$(date -u +%Y-%m-01) -1 day" +%Y-%m)
  curl -fsSL "https://download.db-ip.com/free/dbip-country-lite-${month}.csv.gz" -o "$tmp"
fi
gzip -t "$tmp"
# The API runs as a non-root user: the file must be readable by it.
chmod 644 "$tmp"
docker compose cp "$tmp" api:/data/geoip-country.csv.gz
docker compose restart api
echo "Loaded dbip-country-lite-${month} into the API."
