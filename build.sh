#!/usr/bin/env sh
# Packages the extension into dist/ for Chrome and Firefox.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
FILES="manifest.json src icons"
if command -v zip >/dev/null 2>&1; then
  zip -qr dist/tibia-coin-converter.zip $FILES
else
  python3 -m zipfile -c dist/tibia-coin-converter.zip $FILES
fi
cp dist/tibia-coin-converter.zip dist/tibia-coin-converter.xpi
echo "Built dist/tibia-coin-converter.zip (Chrome) and dist/tibia-coin-converter.xpi (Firefox)"
