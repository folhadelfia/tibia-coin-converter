(function () {
  "use strict";

  const BADGE_CLASS = "tcc-fiat";

  // Primary detection: the Tibia Coin icon that tibia.com puts next to TC amounts, e.g.
  // <img src=".../icon-tibiacointrusted.png" class="VSCCoinImages" title="Transferable Tibia Coins">
  const COIN_IMG_SELECTOR = [
    "img.VSCCoinImages",
    'img[src*="tibiacoin" i]',
    'img[title*="tibia coin" i]',
    'img[alt*="tibia coin" i]',
  ].join(",");

  // Fallback detection: amounts identified by their label text, for places
  // that show a TC amount without the coin icon.
  const LABEL_RE =
    /^\s*((current|minimum|winning|starting)\s+bid|(my\s+)?bid\s+limit)\s*:?\s*$/i;

  const NUMBER_RE = /\d{1,3}(?:[,.]\d{3})+|\d+/g;

  let settings = null;

  // --- helpers --------------------------------------------------------------

  function isBadge(node) {
    return node && node.nodeType === 1 && node.classList.contains(BADGE_CLASS);
  }

  function toInt(str) {
    const n = parseInt(str.replace(/[^\d]/g, ""), 10);
    return isNaN(n) ? null : n;
  }

  // Number in a piece of text; `last` picks the one closest to a following icon.
  function parseTc(text, last) {
    const matches = (text || "").replace(/\(.*?\)/g, "").match(NUMBER_RE);
    if (!matches) return null;
    return toInt(last ? matches[matches.length - 1] : matches[0]);
  }

  function inputOf(el) {
    if (!el || el.nodeType !== 1) return null;
    const sel = "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=checkbox]):not([type=radio])";
    return el.matches(sel) ? el : el.querySelector(sel);
  }

  function textOf(node) {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeType !== 1 || isBadge(node)) return "";
    const clone = node.cloneNode(true);
    clone.querySelectorAll("." + BADGE_CLASS).forEach((b) => b.remove());
    return clone.textContent;
  }

  // A source is where the TC amount is read from: an input or a text node/element.
  function readSource(src) {
    const input = inputOf(src);
    // An empty/unparseable input (e.g. an unset "My Bid Limit") counts as 0 TC.
    if (input) return parseTc(input.value) ?? 0;
    return parseTc(textOf(src), true);
  }

  function hasSource(node) {
    return !!inputOf(node) || parseTc(textOf(node)) !== null;
  }

  function bindInput(src, rerender) {
    const input = inputOf(src);
    if (input && !input.dataset.tccBound) {
      input.dataset.tccBound = "1";
      input.addEventListener("input", rerender);
    }
  }

  // Creates/updates/removes the badge placed right after `anchor`.
  function render(anchor, tc) {
    let badge = anchor.nextSibling;
    while (badge && badge.nodeType === 3 && !badge.textContent.trim()) badge = badge.nextSibling;
    if (!isBadge(badge)) badge = null;

    const formatted = tc === null ? null : TCC.format(tc, settings);
    if (!formatted) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = BADGE_CLASS;
      anchor.after(badge);
    }
    badge.textContent = "≈ " + formatted;
    badge.title = `${settings.tcAmount} TC = ${settings.fiatPrice} ${settings.currency}`;
  }

  // --- icon-based detection -------------------------------------------------

  // Finds the node holding the amount for a coin icon: usually right before
  // it (`<b>1,234</b> <img>` or `<input> <img>`), sometimes right after.
  function findSourceForIcon(img) {
    for (const dir of ["previousSibling", "nextSibling"]) {
      let node = img[dir];
      while (node) {
        if (isBadge(node) || (node.nodeType === 3 && !node.textContent.trim())) {
          node = node[dir];
          continue;
        }
        if (node.nodeType === 1 && node.matches(COIN_IMG_SELECTOR)) break;
        if (hasSource(node)) return node;
        break; // first meaningful neighbour has no number: try the other side
      }
    }
    // Amount and icon in different cells/wrappers: use the parent's text if it
    // is short, or, when the icon sits alone in its wrapper (e.g. its own <td>),
    // the wrapper's previous sibling.
    const parent = img.parentElement;
    if (!parent) return null;
    if (isShortSingleNumber(parent)) return parent;
    if (!textOf(parent).trim() && parent.querySelectorAll("img").length === 1) {
      const prev = parent.previousElementSibling;
      if (prev && (inputOf(prev) || isShortSingleNumber(prev))) return prev;
    }
    return null;
  }

  function isShortSingleNumber(el) {
    const text = textOf(el);
    return text.length < 30 && (text.match(NUMBER_RE) || []).length === 1;
  }

  function annotateIcon(img) {
    const src = findSourceForIcon(img);
    if (!src) return;
    // Badge goes after whichever comes last: the icon or the amount right after it.
    const after =
      src.parentNode === img.parentNode &&
      img.compareDocumentPosition(src) & Node.DOCUMENT_POSITION_FOLLOWING;
    const anchor = after ? src : img;
    const rerender = () => render(anchor, readSource(src));
    bindInput(src, rerender);
    rerender();
  }

  // --- label-based fallback -------------------------------------------------

  function isLabel(el) {
    if (el.children.length > 2) return false;
    const text = el.textContent;
    return text.length < 40 && LABEL_RE.test(text);
  }

  function findValueForLabel(label) {
    let sib = label.nextElementSibling;
    while (sib && !sib.textContent.trim() && !inputOf(sib)) sib = sib.nextElementSibling;
    if (sib && hasSource(sib)) return sib;
    const parent = label.parentElement;
    if (parent && parent.tagName === "TD") {
      const next = parent.nextElementSibling;
      if (next && hasSource(next)) return next;
    }
    return null;
  }

  function annotateLabelValue(valueEl) {
    // Icon-based detection already covers values that carry a coin icon.
    if (valueEl.querySelector(COIN_IMG_SELECTOR)) return;
    const input = inputOf(valueEl);
    const anchor = input || lastContentNode(valueEl);
    if (!anchor) return;
    const rerender = () => render(anchor, readSource(valueEl));
    bindInput(valueEl, rerender);
    rerender();
  }

  function lastContentNode(el) {
    let node = el.lastChild;
    while (node && (isBadge(node) || (node.nodeType === 3 && !node.textContent.trim()))) {
      node = node.previousSibling;
    }
    return node;
  }

  // --- scanning -------------------------------------------------------------

  function scan() {
    if (!settings) return;
    document.querySelectorAll(COIN_IMG_SELECTOR).forEach(annotateIcon);
    document.querySelectorAll("div, span, td, th, b, label").forEach((el) => {
      if (!isLabel(el)) return;
      const valueEl = findValueForLabel(el);
      if (valueEl) annotateLabelValue(valueEl);
    });
  }

  let pending = false;
  const observer = new MutationObserver((mutations) => {
    const relevant = mutations.some((m) =>
      Array.from(m.addedNodes).some((n) => !isBadge(n) && !isBadge(n.parentNode))
    );
    if (!relevant || pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      scan();
    });
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !settings) return;
    for (const key of Object.keys(changes)) {
      if (key in TCC.DEFAULTS) settings[key] = changes[key].newValue;
    }
    scan();
  });

  TCC.load().then((s) => {
    settings = s;
    scan();
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
