/* Password screen for every page. Loaded without defer in each page's <head>.
   This only deters casual visitors: the pages are still in the public repo and
   in the page source. Only the SHA-256 hash of the password is kept here.
   Once someone enters it, this browser stays unlocked (localStorage). */
(function () {
  var HASH = "8d6546721a1d106cf8d27f7326ebae7e83c1592aeb7479b8f7ec9d8d700d464f";
  var KEY = "site-unlocked";
  var root = document.documentElement;

  try { if (localStorage.getItem(KEY) === HASH) return; } catch (e) {}

  root.classList.add("gate-locked");
  var style = document.createElement("style");
  style.textContent =
    "html.gate-locked body > :not(.gate){display:none !important}" +
    ".gate{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;" +
    "background:#fff;font-family:Montserrat,'Helvetica Neue',Helvetica,Arial,sans-serif;color:#555}" +
    ".gate form{display:flex;flex-direction:column;gap:14px;width:min(320px,calc(100vw - 48px))}" +
    ".gate h1{margin:0 0 6px;color:#111;font-size:22px;font-weight:500}" +
    ".gate input{padding:12px 14px;border:1px solid #cfcfcf;font:inherit;font-size:16px}" +
    ".gate input:focus{outline:2px solid #e8622c;outline-offset:-1px;border-color:#e8622c}" +
    ".gate button{padding:12px 14px;border:0;background:#111;color:#fff;font:inherit;font-size:15px;cursor:pointer}" +
    ".gate p{margin:0;min-height:1.4em;color:#c0392b;font-size:14px}";
  document.head.appendChild(style);

  function sha256(text) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)).then(function (buf) {
      return Array.from(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var gate = document.createElement("div");
    gate.className = "gate";
    gate.innerHTML =
      '<form><h1>This site is password protected</h1>' +
      '<label for="gate-pw" style="position:absolute;left:-9999px">Password</label>' +
      '<input id="gate-pw" type="password" placeholder="Password" autocomplete="current-password" required>' +
      '<button type="submit">Enter</button><p role="alert"></p></form>';
    document.body.appendChild(gate);
    var form = gate.querySelector("form");
    var input = gate.querySelector("input");
    var msg = gate.querySelector("p");
    input.focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      sha256(input.value).then(function (h) {
        if (h !== HASH) {
          msg.textContent = "That password isn't right.";
          input.select();
          return;
        }
        try { localStorage.setItem(KEY, HASH); } catch (err) {}
        gate.remove();
        root.classList.remove("gate-locked");
      });
    });
  });
})();
