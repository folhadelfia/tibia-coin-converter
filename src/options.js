(function () {
  const $ = (id) => document.getElementById(id);
  const currency = $("currency");
  for (const [label, codes] of [
    ["Main", TCC.MAIN_CURRENCIES],
    ["Other", TCC.OTHER_CURRENCIES],
  ]) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const c of codes) {
      const opt = document.createElement("option");
      opt.value = opt.textContent = c;
      group.appendChild(opt);
    }
    currency.appendChild(group);
  }

  function read() {
    return {
      currency: currency.value,
      fiatPrice: parseFloat($("fiatPrice").value),
      tcAmount: parseInt($("tcAmount").value, 10),
    };
  }

  function preview(s) {
    const one = TCC.format(1000, s);
    $("preview").textContent = one ? `1,000 TC ≈ ${one}` : "";
  }

  let timer;
  function onChange() {
    const s = read();
    if (!(s.fiatPrice >= 0) || !(s.tcAmount > 0)) {
      $("status").textContent = "";
      return;
    }
    preview(s);
    clearTimeout(timer);
    timer = setTimeout(() => {
      TCC.save(s).then(() => {
        $("status").textContent = "Saved";
        setTimeout(() => ($("status").textContent = ""), 1200);
      });
    }, 250);
  }

  TCC.load().then((s) => {
    // Keep a custom currency if it isn't in the list.
    if (!TCC.CURRENCIES.includes(s.currency)) {
      const opt = document.createElement("option");
      opt.value = opt.textContent = s.currency;
      currency.appendChild(opt);
    }
    currency.value = s.currency;
    $("fiatPrice").value = s.fiatPrice;
    $("tcAmount").value = s.tcAmount;
    preview(s);
    for (const id of ["currency", "fiatPrice", "tcAmount"]) {
      $(id).addEventListener("input", onChange);
    }
  });
})();
