(function () {
  var hash = location.hash;
  var pathMatch = location.pathname.match(/^\/work\/([^/]+)\/?$/i);
  var pathSlug = pathMatch ? pathMatch[1].toLowerCase() : "";
  var map = {
    "invincia": "invincia",
    "kal-utsav": "kal-utsav",
    "night": "kal-utsav",
    "portraits": "portraits",
    "automotive": "automotive"
  };
  var resolved = pathSlug && map[pathSlug]
    ? map[pathSlug]
    : (hash ? map[hash.replace(/^#/, "").toLowerCase()] : "automotive");

  if (resolved && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.invinciaIntro = "true";
    document.documentElement.dataset.introCollection = resolved;
  }
})();
