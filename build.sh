#!/usr/bin/env sh
# Packages the extension into dist/ for Chrome and Firefox.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
zip -qr dist/tibia-coin-converter.zip manifest.json src
cp dist/tibia-coin-converter.zip dist/tibia-coin-converter.xpi
echo "Built dist/tibia-coin-converter.zip (Chrome) and dist/tibia-coin-converter.xpi (Firefox)"
