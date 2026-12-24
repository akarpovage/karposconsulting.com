/* =====================================================================
   Plays the small pictures on the kit, Playbook and free guide cards.
   With a mouse: a picture holds still until the cursor is over its card, then plays once.
   On a phone or tablet (no cursor): a picture plays every time you slide or scroll to its card.
   Used by resources.html, index.html, the service pages and small-business-consulting.html.
   The movements are in graphite.css, section 20. The pictures come from make_product_art.py in Drive.
   ===================================================================== */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var longestPicture = 2400;   // thousandths of a second: a picture can't restart until it has finished
  var hasCursor = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function play(picture) {
    if (picture.classList.contains("play")) return;
    picture.classList.add("play");
    setTimeout(function () { picture.classList.remove("play"); }, longestPicture);   // back to the finished, still picture
  }

  [].slice.call(document.querySelectorAll("svg.art")).forEach(function (picture) {
    var card = picture.closest(".item, .buy") || picture;
    if (hasCursor) {
      card.addEventListener("mouseenter", function () { play(picture); });
    } else if (window.IntersectionObserver) {
      // plays each time the card slides or scrolls into view, as soon as most of the picture shows
      new IntersectionObserver(function (entries) {
        if (entries[entries.length - 1].isIntersecting) play(picture);
      }, { threshold: .6 }).observe(picture);
    }
  });
})();
