/* =====================================================================
   The "See everything you get" windows on the resource library.
   Each button opens the window named in its data-peek. A link like
   /resources.html#playbook-run-smoother opens that product's window too.
   The words in the windows are in resources.html (written by whats_inside.py in Drive).
   ===================================================================== */
(function () {
  if (!window.HTMLDialogElement) return;

  function open(name) {
    var box = document.getElementById(name);
    if (!box || box.open) return;
    box.showModal();
    box.querySelector(".peek-in").scrollTop = 0;
    if (window.kTrack) kTrack("see_inside", { product: box.querySelector(".peek-name").textContent });
  }

  document.addEventListener("click", function (e) {
    var button = e.target.closest("[data-peek]"), box = e.target.closest("dialog.peek");
    if (button) open(button.getAttribute("data-peek"));
    // The X and the dark area around the window both close it
    else if (box && (e.target === box || e.target.closest(".peek-x"))) box.close();
  });

  // The buy button closes the window first, so the checkout pop-up isn't hidden behind it
  document.addEventListener("click", function (e) {
    var box = e.target.closest('dialog.peek a[data-track="begin_checkout"]') && e.target.closest("dialog.peek");
    if (box) box.close();
  }, true);

  function fromLink() {
    var card = location.hash && document.getElementById(location.hash.slice(1));
    var button = card && card.matches(".item") && card.querySelector("[data-peek]");
    if (button) open(button.getAttribute("data-peek"));
  }
  fromLink();
  addEventListener("hashchange", fromLink);
})();
