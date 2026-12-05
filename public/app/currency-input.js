/* Financial fields use centavos on every keystroke; quantity and % fields do not. */
(function () {
  "use strict";
  var decimal = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fields = /^(edit\.(preco|promo)|o\.\d+\.\d+\.p|mto\.[^.]+\.\d+\.\d+\.p|pzb\.\d+\.p|bai\.\d+\.taxa|loc\.(gratisAcima|minimo)|wiz\.gratis|xe\.(fixa|dist\.(base|km))|fid\.min|cp\.min|ck\.troco|dvp\.v|op\.(cost\..+|driverFee|handed))$/;
  function isMoney(el) {
    if (!(el instanceof HTMLInputElement) || el.type !== "text") return false;
    var key = el.getAttribute("data-in") || "";
    return el.hasAttribute("data-money") || fields.test(key) ||
      (key === "cp.v" && document.querySelector('[data-in="cp.tipo"]')?.value === "valor");
  }
  function digits(value) { return String(value).replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12); }
  function format(value) { var n = digits(value); return n ? decimal.format(Number(n) / 100) : ""; }
  function pasteDigits(value) {
    var n = value.trim().replace(/^(R\$|BRL)\s*/i,"").replace(/\s/g,"");
    if (!/^\d+(?:[.,]\d+)*$/.test(n)) return null;
    var m = n.match(/^(.*)[,.](\d{1,2})$/);
    if (m) return m[1].replace(/\D/g, "") + m[2].padEnd(2, "0");
    if (/^\d{1,3}(?:\.\d{3})+$/.test(n) || /^\d+$/.test(n)) return n.replace(/\D/g, "") + "00";
    return null;
  }
  function enhance(el) {
    if (!isMoney(el)) return;
    el.inputMode = "numeric";
    if (!el.placeholder) el.placeholder = "0,00";
  }
  function scan(node) {
    if (node instanceof HTMLInputElement) enhance(node);
    node.querySelectorAll?.("input[data-in],input[data-money]").forEach(enhance);
  }
  document.addEventListener("focusin", function (event) { enhance(event.target); });
  document.addEventListener("input", function (event) {
    var el = event.target;
    if (!isMoney(el) || event.isComposing) return;
    var caret = el.selectionStart;
    var right = caret == null ? 0 : el.value.slice(caret).replace(/\D/g,"").length;
    var value = format(el.value);
    if (el.value === value) return;
    el.value = value;
    var i = value.length;
    while (i > 0 && right > 0) { if (/\d/.test(value[--i])) right--; }
    el.setSelectionRange(i,i);
  }, true);
  document.addEventListener("paste", function (event) {
    var el = event.target;
    if (!isMoney(el) || !event.clipboardData) return;
    var n = pasteDigits(event.clipboardData.getData("text"));
    event.preventDefault();
    if (n === null) return;
    el.value = format(n);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  scan(document);
  new MutationObserver(function (records) {
    records.forEach(function (record) { record.addedNodes.forEach(scan); });
  }).observe(document.body, { childList: true, subtree: true });
})();
