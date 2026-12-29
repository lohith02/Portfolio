(function () {
  var hash = location.hash;
  var map = {
    "#invincia": "invincia",
    "#kal-utsav": "kal-utsav",
    "#night": "kal-utsav",
    "#portraits": "portraits",
    "#automotive": "automotive",
    "": "automotive"
  };
  if (Object.prototype.hasOwnProperty.call(map, hash) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.dataset.invinciaIntro = "true";
    document.documentElement.dataset.introCollection = map[hash];
  }
})();
