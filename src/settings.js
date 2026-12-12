// Shared between the content script and the options page.
var TCC = (globalThis.TCC = globalThis.TCC || {});

TCC.CURRENCIES = [
  "EUR", "USD", "GBP", "BRL", "PLN", "SEK", "NOK", "DKK", "CHF",
  "CAD", "AUD", "MXN", "ARS", "CLP", "COP", "PEN", "CZK", "HUF", "TRY"
];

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
