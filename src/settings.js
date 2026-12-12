// Shared between the content script and the options page.
var TCC = (globalThis.TCC = globalThis.TCC || {});

// Where most Tibia players are: listed first in the dropdown.
TCC.MAIN_CURRENCIES = ["EUR", "BRL", "PLN"];
TCC.OTHER_CURRENCIES = [
  "USD", "GBP", "SEK", "NOK", "DKK", "CHF", "CZK", "HUF", "TRY",
  "CAD", "MXN", "ARS", "CLP", "COP", "PEN", "AUD"
];
TCC.CURRENCIES = TCC.MAIN_CURRENCIES.concat(TCC.OTHER_CURRENCIES);

// Default: 250 TC cost 9 EUR.
TCC.DEFAULTS = { currency: "EUR", fiatPrice: 9, tcAmount: 250 };

TCC.load = function () {
  return new Promise((resolve) => {
    chrome.storage.sync.get(TCC.DEFAULTS, (items) => resolve(items));
  });
};

TCC.save = function (settings) {
  return new Promise((resolve) => chrome.storage.sync.set(settings, resolve));
};

TCC.format = function (tc, settings) {
  const value = (tc * Number(settings.fiatPrice)) / Number(settings.tcAmount);
  if (!isFinite(value)) return null;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: settings.currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch (e) {
    return value.toFixed(2) + " " + settings.currency;
  }
};
