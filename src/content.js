(function () {
  "use strict";

  // Matches label text such as "Current Bid:", "Minimum Bid:", "Winning Bid:".
  // Matching on content (not on page-specific selectors) keeps this working on
  // the auction list, the single-auction page and the auction history.
  // Also matches "My Bid Limit:".
  const LABEL_RE =
    /^\s*((current|minimum|winning|starting)\s+bid|(my\s+)?bid\s+limit)\s*:?\s*$/i;
  const MARK = "tccFiat";
  const BADGE_CLASS = "tcc-fiat";

  let settings = null;

  function parseTc(text) {
    const m = /(\d{1,3}(?:[,.\s]\d{3})+|\d+)/.exec(text || "");
    if (!m) return null;
    const n = parseInt(m[1].replace(/[^\d]/g, ""), 10);
    return isNaN(n) ? null : n;
  }

  // The value may be plain text or an input field (e.g. "My Bid Limit").
  function inputOf(el) {
    return el.matches("input")
      ? el
      : el.querySelector("input:not([type=hidden]):not([type=submit]):not([type=button])");
  }

  function hasValue(el) {
    return !!inputOf(el) || parseTc(el.textContent) !== null;
  }

  // Finds the element holding the number that belongs to a label element.
  function findValueElement(label) {
    // Usual layout: <div label>Current Bid:</div><div value><b>1,234</b><img coin></div>
    let sib = label.nextElementSibling;
    while (sib && !sib.textContent.trim() && !inputOf(sib)) sib = sib.nextElementSibling;
    if (sib && hasValue(sib)) return sib;
    // Table layout: <td>Current Bid:</td><td>1,234</td> inside different parents.
    const parent = label.parentElement;
    if (parent && parent.tagName === "TD") {
      const next = parent.nextElementSibling;
      if (next && hasValue(next)) return next;
    }
    return null;
  }

  function isLabel(el) {
    // Only leaf-ish elements whose own text is the label.
    if (el.children.length > 2) return false;
    const text = el.textContent;
    return text.length < 40 && LABEL_RE.test(text);
  }

  function annotate(valueEl) {
    const input = inputOf(valueEl);
    if (input && valueEl.matches("input")) valueEl = input.parentElement;
    if (input && !input.dataset.tccBound) {
      input.dataset.tccBound = "1";
      input.addEventListener("input", () => annotate(valueEl));
    }
    const text = input ? input.value : valueEl.textContent.replace(/\(.*?\)/g, "");
    const tc = parseTc(text);
    let badge = valueEl.querySelector("." + BADGE_CLASS);
    const formatted = tc === null ? null : TCC.format(tc, settings);
    if (!formatted) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = BADGE_CLASS;
      if (input && input.parentElement === valueEl) input.after(badge);
      else valueEl.appendChild(badge);
    }
    badge.textContent = "≈ " + formatted;
    badge.title = `${settings.tcAmount} TC = ${settings.fiatPrice} ${settings.currency}`;
    valueEl.dataset[MARK] = String(tc);
  }

  function scan(root) {
    if (!settings) return;
    const scope = root && root.querySelectorAll ? root : document;
    const candidates = scope.querySelectorAll("div, span, td, th, b, label");
    for (const el of candidates) {
      if (!isLabel(el)) continue;
      const valueEl = findValueElement(el);
      if (valueEl) annotate(valueEl);
    }
  }

  function refreshAll() {
    document.querySelectorAll("." + BADGE_CLASS).forEach((b) => b.remove());
    scan(document);
  }

  let pending = false;
  const observer = new MutationObserver((mutations) => {
    // Ignore our own badge insertions.
    const relevant = mutations.some((m) =>
      Array.from(m.addedNodes).some(
        (n) => !(n.nodeType === 1 && n.classList.contains(BADGE_CLASS))
      )
    );
    if (!relevant || pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      scan(document);
    });
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    for (const key of Object.keys(changes)) {
      if (key in TCC.DEFAULTS) settings[key] = changes[key].newValue;
    }
    refreshAll();
  });

  TCC.load().then((s) => {
    settings = s;
    scan(document);
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
