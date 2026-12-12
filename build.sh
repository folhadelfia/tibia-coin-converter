#!/usr/bin/env sh
# Packages the extension into dist/ for Chrome and Firefox.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
FILES="manifest.json src icons"
if command -v zip >/dev/null 2>&1; then
  zip -qr dist/tc-price-converter-for-tibia.zip $FILES
else
  python3 -m zipfile -c dist/tc-price-converter-for-tibia.zip $FILES
fi
cp dist/tc-price-converter-for-tibia.zip dist/tc-price-converter-for-tibia.xpi
echo "Built dist/tc-price-converter-for-tibia.zip (Chrome) and dist/tc-price-converter-for-tibia.xpi (Firefox)"
