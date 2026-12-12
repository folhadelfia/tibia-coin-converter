# TC Price Converter for Tibia

Browser extension (Chrome and Firefox, Manifest V3) that shows the fiat value
next to Tibia Coin amounts on tibia.com, e.g. bids in the Char Bazaar.

Amounts are found by the Tibia Coin icon tibia.com places next to them
(`img.VSCCoinImages`, or an image whose file name or title mentions Tibia
Coins), so any TC amount on any tibia.com page is covered. As a fallback,
amounts without an icon are found by their label (**Current Bid**,
**Minimum Bid**, **Winning Bid**, **My Bid Limit**). Content loaded later is
picked up by a MutationObserver, and editable amounts (inputs) update as you
type.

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

## License

MIT, see [LICENSE](LICENSE).
