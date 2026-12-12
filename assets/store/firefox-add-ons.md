# Firefox Add-ons (addons.mozilla.org) listing

Text to paste into the AMO Developer Hub when submitting the add-on.

## Describe Add-on

**Name**

```
Tibia Coin Converter
```

**Add-on URL**

```
tibia-coin-converter
```

**Summary** (max. 250 characters)

```
See what Tibia Coin amounts are worth in real money. Shows the value in euro, real, złoty or another currency next to Char Bazaar bids and other Tibia Coin prices on tibia.com, using your own rate.
```

**Description**

```
See what a character really costs. Tibia Coin Converter shows the value of Tibia Coin amounts in your own currency, right next to the TC price on tibia.com.

Browsing the Char Bazaar, you see bids like "Current Bid: 10,950 TC". To know what that means in real money, you usually grab a calculator and work it out from what you pay for 250 coins. This add-on does it for you: next to every bid you get a small badge such as "≈ €394.20".

What it does
• Shows the fiat value next to Current Bid, Minimum Bid, Winning Bid and My Bid Limit
• Works on the auction list, on each auction's detail page and on other tibia.com pages that show Tibia Coin amounts
• Updates the "My Bid Limit" value while you type your bid
• Picks up auctions loaded or changed after the page opened

Your rate, your currency
Click the add-on icon and enter what you pay and how many Tibia Coins that buys, for example 9 EUR for 250 TC. Choose from 19 currencies, with euro, Brazilian real and Polish złoty at the top. Changes apply to open pages right away.

Privacy
The add-on only runs on tibia.com. It reads the page to find Tibia Coin amounts and never sends anything anywhere. Your rate and currency are kept in your browser's add-on storage. No accounts, no tracking, no ads.

Tibia Coin Converter is a fan-made tool. It is not affiliated with, endorsed by or connected to CipSoft GmbH. Tibia and Tibia Coins are trademarks of CipSoft GmbH.
```

**Categories**

- Games & Entertainment
- Shopping

**Tags**

```
tibia, currency converter, char bazaar
```

**Support website**

```
https://github.com/folhadelfia/tibia-coin-converter/issues
```

**License**

Pick one in the form (e.g. MIT). The repository has no LICENSE file yet, so
add a matching one before publishing.

**Privacy policy**

Leave empty: the add-on collects no data, and the manifest declares this with
`data_collection_permissions: { required: ["none"] }`.

## Images

- Icon: `icons/logo-128.png` (AMO uses the manifest icons)
- Screenshots: `assets/store/screenshot-1-bazaar.png`,
  `assets/store/screenshot-2-settings.png`,
  `assets/store/screenshot-3-currencies.png`

## Notes to reviewer

```
No build step, minification or bundling: the submitted files are the source files from the repository (https://github.com/folhadelfia/tibia-coin-converter). The package is created with build.sh, which only zips manifest.json, src/ and icons/.

To test: open https://www.tibia.com/charactertrade/?subtopic=currentcharactertrades (no login needed). Each auction's Minimum Bid / Current Bid shows a badge with the converted value. Click the toolbar icon to change the rate or currency; open pages update right away.

Permissions: "storage" only, to keep the user's rate and currency. The content script runs only on tibia.com and makes no network requests.
```
