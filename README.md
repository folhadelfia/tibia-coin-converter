# Tibia Coin Converter

Browser extension (Chrome and Firefox, Manifest V3) that shows the fiat value
next to Tibia Coin amounts on tibia.com, such as **Current Bid**, **Minimum Bid**, **My Bid Limit**
and **Winning Bid** in the Char Bazaar (the auction list and single-auction pages).

Values are found by their label text, not by page URL, so any tibia.com page
using these labels is covered. Content loaded later is picked up by a
MutationObserver.

## Configuration

Click the toolbar icon (or open the extension's options):

- **Price** + **currency**: what you pay, e.g. `9` `EUR`
- **TC amount**: how many Tibia Coins that buys, e.g. `250`

Changes are saved automatically and applied to open tabs right away.

## Install for development

**Chrome / Chromium**: `chrome://extensions` → enable *Developer mode* →
*Load unpacked* → select this folder.

**Firefox**: `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on…*
→ select `manifest.json`.

## Package

```sh
./build.sh
```
