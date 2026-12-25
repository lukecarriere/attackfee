// Fill each /pricing class cell from GET /v1/price?action=<class>. The HTML already
// shows the no-JS fallback link. A failed request or a null usd leaves that link.
(function () {
  var classes = ["search", "write", "account", "admin"];
  for (var i = 0; i < classes.length; i++) {
    (function (cls) {
      var cell = document.querySelector('[data-price="' + cls + '"]');
      if (!cell) return;
      fetch("/v1/price?action=" + cls).then(function (res) {
        if (!res.ok) return null;
        return res.json();
      }).then(function (body) {
        if (!body || typeof body.usd !== "string" || body.usd === "") return;
        cell.textContent = "$" + body.usd;
      }).catch(function () {});
    })(classes[i]);
  }
})();
