/* =====================================================================
   The "You" map on the homepage: every task runs on the owner. A few
   seconds after it comes into view, it switches by itself (once) to show the
   systems running it all in the background. Visitors can switch it back and forth with the
   two buttons above it, or by tapping anywhere on the map.
   Used by index.html. Styles are in graphite.css, section 19.

   To change the words or tasks, edit the list in index.html (id="owner-map").
   Each task has data-x and data-y: its place as a percent of the map.
   ===================================================================== */
(function () {
  var map = document.getElementById("owner-map");
  if (!map) return;
  var canvas = map.querySelector("canvas"), pen = canvas.getContext("2d");
  var switchBox = document.querySelector(".owner-switch"), buttons = [].slice.call(switchBox.querySelectorAll("button")), caption = document.getElementById("owner-map-caption");
  var taskPills = [].slice.call(map.querySelectorAll("[data-x]"));
  var calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  var connected = false;   // are the systems running it?
  var wire = 0;            // 0 = every line ends at "You", 1 = every line ends at the next task
  var onScreen = false, running = false, lastTime = 0, width = 0, height = 0;

  // Put each task in its place, and match the canvas to the size of the map
  taskPills.forEach(function (pill) { pill.style.left = pill.dataset.x + "%"; pill.style.top = pill.dataset.y + "%"; });
  function resize() {
    var sharpness = Math.min(devicePixelRatio || 1, 2);
    width = map.clientWidth; height = map.clientHeight;
    canvas.width = width * sharpness; canvas.height = height * sharpness;
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    draw(performance.now() / 1000);
  }
  function placeOf(pill) { return [width * pill.dataset.x / 100, height * pill.dataset.y / 100]; }

  function draw(now) {
    var time = calmMotion ? 0 : now, center = [width / 2, height / 2];
    pen.clearRect(0, 0, width, height);

    // The heat around "You" fades once the systems connect
    var reach = Math.min(width * .3, height * .49) * (1 + Math.sin(time * 2.4) * .025);
    var heat = pen.createRadialGradient(center[0], center[1], 10, center[0], center[1], reach);
    heat.addColorStop(0, "rgba(232,80,74,.72)"); heat.addColorStop(1, "rgba(232,80,74,0)");
    pen.globalAlpha = 1 - wire * .8; pen.fillStyle = heat;
    pen.fillRect(0, 0, width, height);

    pen.globalCompositeOperation = "lighter";
    taskPills.forEach(function (pill, i) {
      var from = placeOf(pill), next = placeOf(taskPills[(i + 1) % taskPills.length]);
      var to = [0, 1].map(function (k) { return center[k] + (next[k] - center[k]) * wire; });
      var middle = [0, 1].map(function (k) { return (from[k] + to[k]) / 2 + ((from[k] + to[k]) / 2 - center[k]) * .28 * wire; });
      var across = [from[1] - to[1], to[0] - from[0]], length = Math.hypot(across[0], across[1]) || 1;
      // Each connection is seven thin strands that sway a little
      function bend(strand) {
        var sway = (strand - 3) * 6 + Math.sin(time * .9 + strand * 1.3 + i) * 11;
        return [middle[0] + across[0] / length * sway, middle[1] + across[1] / length * sway];
      }
      var color = pen.createLinearGradient(from[0], from[1], to[0], to[1]);
      color.addColorStop(0, "#FFA36C"); color.addColorStop(1, "#E8504A");
      pen.strokeStyle = color; pen.globalAlpha = .55;
      for (var strand = 0; strand < 7; strand++) {
        var curve = bend(strand);
        pen.lineWidth = strand === 3 ? 2.2 : 1;
        pen.beginPath(); pen.moveTo(from[0], from[1]); pen.quadraticCurveTo(curve[0], curve[1], to[0], to[1]); pen.stroke();
      }
      // Small lights carry the work along the lines
      pen.fillStyle = "#FFE3CC";
      for (var light = 0; light < 3; light++) {
        var t = (time * .28 + light / 3 + i * .13) % 1, r = 1 - t, b = bend(light * 3);
        var x = r * r * from[0] + 2 * r * t * b[0] + t * t * to[0], y = r * r * from[1] + 2 * r * t * b[1] + t * t * to[1];
        pen.globalAlpha = Math.sin(t * Math.PI); pen.beginPath(); pen.arc(x, y, 3, 0, 7); pen.fill();
        pen.globalAlpha *= .2; pen.beginPath(); pen.arc(x, y, 9, 0, 7); pen.fill();
      }
    });
    pen.globalCompositeOperation = "source-over"; pen.globalAlpha = 1;
  }

  // Animate only while the map is on screen, so the rest of the page stays fast
  function frame(milliseconds) {
    if (!onScreen) { running = false; return; }
    var now = milliseconds / 1000, passed = Math.min(now - lastTime, .1); lastTime = now;
    wire += ((connected ? 1 : 0) - wire) * (calmMotion ? 1 : 1 - Math.exp(-passed * 2.6));
    draw(now);
    if (calmMotion) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function start() { if (!running && onScreen) { running = true; lastTime = performance.now() / 1000; requestAnimationFrame(frame); } }

  var secondsBeforeSwitch = 5, autoTimer = null, touched = false;
  function show(systemsOn) {
    connected = systemsOn;
    map.classList.toggle("connected", systemsOn);
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String((b.dataset.systems === "on") === systemsOn)); });
    caption.textContent = systemsOn
      ? "I set up the systems with you, and all of this runs in the background while you run the business."
      : "Right now, nothing moves until you get to it.";
    start();
  }
  // A hint and a slow glow point to the switch until the visitor uses it
  switchBox.hidden = false; switchBox.classList.add("new"); document.getElementById("owner-hint").hidden = false;
  function choose(systemsOn) {
    touched = true; clearTimeout(autoTimer); switchBox.classList.remove("new"); show(systemsOn);
    if (window.kTrack) kTrack("owner_map_connect", { connected: connected });
  }
  map.addEventListener("click", function () { choose(!connected); });
  buttons.forEach(function (b) {
    b.addEventListener("click", function () { choose(b.dataset.systems === "on"); });
  });
  // Switch by itself once, after the visitor has had time to read the first view
  new IntersectionObserver(function (entries) {
    clearTimeout(autoTimer);
    if (entries[0].isIntersecting && !touched && !calmMotion) autoTimer = setTimeout(function () { touched = true; show(true); }, secondsBeforeSwitch * 1000);
  }, { threshold: .7 }).observe(map);

  new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; start(); }, { rootMargin: "80px" }).observe(map);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(map); else { resize(); addEventListener("resize", resize); }
})();
