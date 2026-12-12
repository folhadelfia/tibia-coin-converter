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
  // `edge` ("end"/"start") reads only a number touching that edge of the text,
  // i.e. the side facing the coin icon.
  function readSource(src, edge) {
    const input = inputOf(src);
    // An empty/unparseable input (e.g. an unset "My Bid Limit") counts as 0 TC.
    if (input) return parseTc(input.value) ?? 0;
    const text = textOf(src);
    return edge ? edgeNumber(text, edge) : parseTc(text, true);
  }

  const END_NUMBER_RE = /(\d{1,3}(?:[,.]\d{3})+|\d+)\s*\(?\s*$/;
  const START_NUMBER_RE = /^\s*\)?\s*(\d{1,3}(?:[,.]\d{3})+|\d+)(?!\d)/;

  function edgeNumber(text, edge) {
    const m = (edge === "end" ? END_NUMBER_RE : START_NUMBER_RE).exec(text || "");
    return m ? toInt(m[1]) : null;
  }

  // An input directly next to the icon, or an element that is just a wrapper around one.
  function isInputNeighbour(node) {
    if (node.nodeType !== 1) return false;
    return !!inputOf(node) && (node.matches("input") || !textOf(node).trim());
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
  // Returns { src, edge } or null. The amount must touch the icon: "1,234 <img>"
  // matches, "35 Quests completed <img>" does not.
  function findSourceForIcon(img) {
    for (const [dir, edge] of [["previousSibling", "end"], ["nextSibling", "start"]]) {
      let node = img[dir];
      while (node) {
        if (isBadge(node) || (node.nodeType === 3 && !node.textContent.trim())) {
          node = node[dir];
          continue;
        }
        if (node.nodeType === 1 && (node.matches(COIN_IMG_SELECTOR) || node.matches("br"))) break;
        if (isInputNeighbour(node)) return { src: node };
        if (edgeNumber(textOf(node), edge) !== null) return { src: node, edge };
        break; // first meaningful neighbour has no adjacent number: try the other side
      }
    }
    // Amount and icon in different cells/wrappers: use the parent's text if it
    // is short, or, when the icon sits alone in its wrapper (e.g. its own <td>),
    // the wrapper's previous sibling.
    const parent = img.parentElement;
    if (!parent) return null;
    if (isShortSingleNumber(parent)) return { src: parent };
    if (!textOf(parent).trim() && parent.querySelectorAll("img").length === 1) {
      const prev = parent.previousElementSibling;
      if (prev && (isInputNeighbour(prev) || isShortSingleNumber(prev))) return { src: prev };
    }
    return null;
  }

  // Text that is just an amount ("1,234", " 500 "), with no words around it.
  function isShortSingleNumber(el) {
    const text = textOf(el);
    return (
      text.length < 30 &&
      (text.match(NUMBER_RE) || []).length === 1 &&
      !/\p{L}/u.test(text)
    );
  }

  function annotateIcon(img) {
    const found = findSourceForIcon(img);
    if (!found) {
      // No amount next to this icon (anymore): drop a stale badge.
      render(img, null);
      return;
    }
    const { src, edge } = found;
    // Badge goes after whichever comes last: the icon or the amount right after it.
    const after =
      src.parentNode === img.parentNode &&
      img.compareDocumentPosition(src) & Node.DOCUMENT_POSITION_FOLLOWING;
    const anchor = after ? src : img;
    const rerender = () => render(anchor, readSource(src, edge));
    bindInput(src, rerender);
    rerender();
  }

  // --- label-based fallback -------------------------------------------------

  // A label is a small element whose own text is the label, e.g.
  // <div class="ShortAuctionDataLabel">Minimum Bid:</div>. Containers whose
  // text only happens to equal a label (a block holding the label plus a form
  // with no text) are rejected, so only inline formatting children are allowed.
  const INLINE_TAGS = new Set(["B", "STRONG", "I", "EM", "SPAN", "FONT", "NOBR", "SMALL"]);

  function isLabel(el) {
    for (const child of el.querySelectorAll("*")) {
      if (!INLINE_TAGS.has(child.tagName) || isBadge(child)) return false;
    }
    const text = el.textContent;
    return text.length < 40 && LABEL_RE.test(text);
  }

  // A label's value must be just an amount ("<b>5,750</b>"), an amount with a
  // coin icon, or an input; never a block of text that happens to contain numbers.
  function isLabelValue(el) {
    return (
      !!el.querySelector(COIN_IMG_SELECTOR) || isInputNeighbour(el) || isShortSingleNumber(el)
    );
  }

  function findValueForLabel(label) {
    let sib = label.nextElementSibling;
    while (sib && !sib.textContent.trim() && !inputOf(sib)) sib = sib.nextElementSibling;
    if (sib && isLabelValue(sib)) return sib;
    const parent = label.parentElement;
    if (parent && parent.tagName === "TD") {
      const next = parent.nextElementSibling;
      if (next && isLabelValue(next)) return next;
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
