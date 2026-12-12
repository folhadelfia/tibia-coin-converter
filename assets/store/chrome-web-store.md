# Chrome Web Store listing

Text to paste into the Chrome Web Store developer dashboard. The store shows
the description as plain text, so it is written without Markdown formatting.

## Store listing tab

**Name** (from manifest.json)

```
TC Price Converter for Tibia
```

**Summary** (max. 132 characters, from the manifest description)

```
Shows the fiat value of Tibia Coin amounts (e.g. Char Bazaar bids) next to the TC price.
```

**Description**

```
See what a character really costs. This extension shows the value of Tibia Coin amounts in your own currency, right next to the TC price on tibia.com.

Browsing the Char Bazaar, you see bids like "Current Bid: 10,950 TC". To know what that means in real money, you usually grab a calculator and work it out from what you pay for 250 coins. This extension does it for you: next to every bid you get a small badge such as "≈ €394.20".

WHAT IT DOES
• Shows the fiat value next to Current Bid, Minimum Bid, Winning Bid and My Bid Limit
• Works on the auction list, on each auction's detail page and on other tibia.com pages that show Tibia Coin amounts
• Updates the "My Bid Limit" value while you type your bid
• Picks up auctions loaded or changed after the page opened

YOUR RATE, YOUR CURRENCY
Click the extension icon and enter what you pay and how many Tibia Coins that buys, for example 9 EUR for 250 TC. Choose from 19 currencies, with euro, Brazilian real and Polish złoty at the top. Changes apply to open pages right away.

PRIVACY
The extension only runs on tibia.com. It reads the page to find Tibia Coin amounts and never sends anything anywhere. Your rate and currency are kept in your browser's extension storage. No accounts, no tracking, no ads.

TC Price Converter for Tibia is a fan-made tool. It is not affiliated with, endorsed by or connected to CipSoft GmbH. Tibia and Tibia Coins are trademarks of CipSoft GmbH.
```

**Category**

Lifestyle > Games (alternative: Productivity > Tools)

**Language**

English

**Graphic assets**

- Store icon: `icons/logo-128.png`
- Screenshots (1280x800): `assets/store/screenshot-1-bazaar.png`,
  `assets/store/screenshot-2-settings.png`,
  `assets/store/screenshot-3-currencies.png`

## Privacy practices tab

**Single purpose description**

```
Shows the value of Tibia Coin amounts on tibia.com in a currency chosen by the user, based on an exchange rate the user enters.
```

**Permission justification: storage**

```
Saves the user's settings: the price they pay, the currency and how many Tibia Coins that price buys. Nothing else is stored.
```

**Host permission justification** (content script on tibia.com)

```
The content script runs only on tibia.com pages, where it finds Tibia Coin amounts (such as Char Bazaar bids) and adds the converted value next to them. It does not read or change anything else and makes no network requests.
```

**Are you using remote code?**

No, I am not using remote code.

**Data usage**

- Collected user data: none of the categories apply (leave all unchecked).
- Certify all three statements: data is not sold to third parties, not used
  or transferred for purposes unrelated to the single purpose, and not used to
  determine creditworthiness or for lending.

**Privacy policy URL**

Not required, as no user data is collected.
