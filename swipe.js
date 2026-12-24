/* =====================================================================
   Swipe rows on phones: one full card at a time, with arrows and dots under it.
   Works on every row of cards marked "rail" or "peek-row", and on the free guides.
   Wider screens are untouched. Looks are in graphite.css, section 22.
   ===================================================================== */
(function () {
  var mostDots = 6;              // more cards than this and the dots become "2 of 11"
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = matchMedia("(max-width:700px)");

  function make(tag, name, label) {
    var el = document.createElement(tag);
    if (name) el.className = name;
    if (label) { el.type = "button"; el.setAttribute("aria-label", label); }
    return el;
  }
  var arrow = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 3 6 6-6 6"/></svg>';

  [].slice.call(document.querySelectorAll(".rail,.peek-row,.free-s .items")).forEach(function (row) {
    var nav = make("div", "swipe-nav"), back = make("button", "back", "Previous card"), next = make("button", "next", "Next card"), place = make("span", "place");
    back.innerHTML = next.innerHTML = arrow;
    nav.append(back, place, next);
    row.classList.add("swipe");
    row.after(nav);
    var cards = [], at = 0;

    function show() {
      if (!cards.length) return;
      var left = row.getBoundingClientRect().left;
      at = 0;
      cards.forEach(function (card, i) { if (Math.abs(card.getBoundingClientRect().left - left) < Math.abs(cards[at].getBoundingClientRect().left - left)) at = i; });
      back.disabled = at === 0; next.disabled = at === cards.length - 1;
      if (cards.length > mostDots) place.textContent = (at + 1) + " of " + cards.length;
      else [].slice.call(place.children).forEach(function (dot, i) { dot.classList.toggle("on", i === at); });
    }
    // Counts the cards again when the kit filter hides some of them
    function count() {
      cards = [].slice.call(row.children).filter(function (card) { return card.offsetWidth; });
      nav.hidden = cards.length < 2;
      place.textContent = "";
      if (cards.length <= mostDots) cards.forEach(function () { place.append(make("i")); });
      show();
    }
    function move(by) {
      var card = cards[Math.max(0, Math.min(cards.length - 1, at + by))];
      row.scrollBy({ left: card.getBoundingClientRect().left - row.getBoundingClientRect().left, behavior: calm ? "auto" : "smooth" });
    }
    back.onclick = function () { move(-1); };
    next.onclick = function () { move(1); };
    var waiting = false;
    row.addEventListener("scroll", function () { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; show(); }); } }, { passive: true });
    new MutationObserver(count).observe(row, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });
    phone.addEventListener("change", count);
    addEventListener("load", count);
    count();

    // The first time a row comes up, the cards lean over for a moment to show there's more
    if (!calm && window.IntersectionObserver) {
      var watch = new IntersectionObserver(function (seen) {
        if (!seen[seen.length - 1].isIntersecting) return;
        watch.disconnect();
        if (!phone.matches || nav.hidden || row.scrollLeft > 4) return;
        row.classList.add("lean");
        setTimeout(function () { row.classList.remove("lean"); }, 1500);
      }, { threshold: .6 });
      watch.observe(row);
    }
  });
})();
