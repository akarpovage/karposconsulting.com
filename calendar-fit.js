/* Fits the HubSpot booking calendar to its card. HubSpot tells the page how tall each step is,
   but its own script ignores that message for our account's region, so this file listens for it.
   The look of the calendar frame is in graphite.css, "Booking calendar". Used by index.html and book.html. */
(function () {
  var box = document.getElementById("hs-meetings");
  if (!box) return;
  addEventListener("message", function (message) {
    var frame = box.querySelector("iframe"), tall = message.data && message.data.height;
    if (!frame || message.source !== frame.contentWindow || !/^https:\/\/meetings[a-z0-9-]*\.hubspot\.com$/.test(message.origin)) return;
    if (tall > 0 && tall < 3000) box.style.setProperty("--calendar-height", Math.ceil(tall) + "px");
  });
})();
