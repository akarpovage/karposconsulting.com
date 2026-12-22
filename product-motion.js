/* =====================================================================
   Plays the small pictures on the kit, Playbook and free guide cards.
   Each picture plays once when it scrolls into view, one card after another,
   then holds still. Pointing at a card plays it again. Nothing loops.
   Used by resources.html, index.html and the service pages.
   The movements are in graphite.css, section 20. The pictures come from make_product_art.py in Drive.
   ===================================================================== */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
  var gapBetweenCards = 350;   // thousandths of a second
  var pictures = [].slice.call(document.querySelectorAll("svg.art")), line = [], working = false;

  function playNext() {
    var picture = line.shift();
    if (!picture) { working = false; return; }
    var place = picture.getBoundingClientRect();
    if (place.bottom < 0 || place.top > innerHeight) {   // already scrolled past: show it finished and move on
      picture.classList.remove("play", "wait"); playNext(); return;
    }
    working = true; picture.classList.remove("wait");
    setTimeout(playNext, gapBetweenCards);
  }
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      watcher.unobserve(entry.target); line.push(entry.target);
    });
    if (!working) playNext();
  }, { threshold: .45 });

  pictures.forEach(function (picture) {
    picture.classList.add("play", "wait");   // "wait" holds the picture on its first moment
    watcher.observe(picture);
    var card = picture.closest(".item, a"), lastPlay = 0;
    if (card) card.addEventListener("pointerenter", function (event) {
      if (event.pointerType !== "mouse" || picture.classList.contains("wait") || Date.now() - lastPlay < 2500) return;
      lastPlay = Date.now(); picture.classList.remove("play"); picture.getBoundingClientRect(); picture.classList.add("play");
    });
  });
})();
