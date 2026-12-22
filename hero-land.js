/* =====================================================================
   The landscape under the homepage headline: a mountain range at sunset,
   rolling ground made of map lines, and one strong tree with its roots
   running down through it. The tree grows once when the page opens. Then
   the ground rolls slowly, light travels up the roots, and the fruit
   brightens when it arrives. A tap or click sends a rush of light up.
   Used by index.html. The space it sits in is set by .hero in
   graphite.css, section 4. If this file can't run, a plain sunset shows.
   ===================================================================== */
(function () {
  var hero = document.querySelector(".hero"); if (!hero) return;
  var canvas = document.createElement("canvas"), pen = canvas.getContext("2d"); if (!pen) return;
  canvas.className = "hero-land"; canvas.setAttribute("aria-hidden", "true"); hero.appendChild(canvas);
  function layer() { var c = document.createElement("canvas"); return { c: c, p: c.getContext("2d") }; }
  var sky = layer(), wood = layer();                      // drawn once and reused, so each frame is cheap
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, GROW = 2400;
  var W, H, sharp, S, tree, ground, lights = [], nextLight = 0, born = 0, last = 0, ready = false, running = false, onScreen = true;

  /* Where things sit. x = the tree's spot in pixels, size = how big it is, land = height of the ground above the bottom edge.
     On wide screens the tree stands to the right of the words. On narrower ones it stands under the button. */
  function setup(w) {
    if (w < 700) return { x: w / 2, size: .58, land: 172 }; if (w < 1200) return { x: w / 2, size: .66, land: 190 };
    var size = Math.min(1.08, .82 + (w - 1200) / 240 * .18); return { x: Math.max(w / 2 + 318 + 157 * size, w * .79), size: size, land: 205 };
  }

  var CORAL = [232, 80, 74], PEACH = [255, 163, 108], CREAM = [255, 226, 204], SAND = [246, 240, 232], NIGHT = [22, 20, 24];
  function mix(a, b, t) { t = Math.max(0, Math.min(1, t)); return a.map(function (c, i) { return Math.round(c + (b[i] - c) * t); }); }
  function rgb(c, a) { return "rgba(" + c + "," + (a == null ? 1 : a) + ")"; }
  var seed = 11; function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }

  // ---------- the tree ----------
  // One limb: walks forward, bends a little, gets thinner, then splits into two sturdy limbs
  function limb(list, from, angle, long, thick, thin, splits, bend, spread) {
    var steps = Math.max(4, Math.round(long / 5)), p = list[from], kink = random() * 6.28, x = p.x, y = p.y, id = from;
    for (var i = 1; i <= steps; i++) { angle += bend / steps + Math.sin(i / steps * 6.28 + kink) * .055; x += Math.cos(angle) * long / steps; y += Math.sin(angle) * long / steps; list.push({ x: x, y: y, up: id, w: thick + (thin - thick) * i / steps, far: list[id].far + long / steps }); id = list.length - 1; }
    if (!splits) { list[id].end = true; return; }
    var side = random() < .5 ? -1 : 1;
    limb(list, id, angle - spread * (.75 + random() * .3) * side, long * (.72 + random() * .14), thin * .92, thin * .5, splits - 1, .25 * side, spread * .95);
    limb(list, id, angle + spread * (.7 + random() * .4) * side, long * (.6 + random() * .14), thin * .74, thin * .4, splits - 1, -.22 * side, spread * .95);
  }
  function grow() {
    seed = 11; var up = -Math.PI / 2, crown = [{ x: 0, y: 4, up: -1, w: 34, far: 0 }], roots = [{ x: 0, y: -4, up: -1, w: 30, far: 0 }];
    // trunk: wide at the foot, straight and solid
    for (var i = 1; i <= 16; i++) crown.push({ x: Math.sin(i / 7) * 2.5, y: 4 - i * 5.4, up: i - 1, w: 21 + 13 * Math.pow(1 - i / 16, 2.4), far: i * 5.4 });
    limb(crown, 16, up - .04, 80, 17, 10, 3, .08, .5); limb(crown, 13, up - .86, 70, 14, 8.5, 3, .42, .48); limb(crown, 14, up + .84, 72, 14, 8.5, 3, -.4, .48);
    limb(crown, 11, up - 1.18, 58, 9.5, 5.5, 2, .5, .46); limb(crown, 12, up + 1.2, 56, 9.5, 5.5, 2, -.52, .46);
    limb(roots, 0, .34, 96, 17, 9, 3, .3, .42); limb(roots, 0, Math.PI - .34, 96, 17, 9, 3, -.3, .42); limb(roots, 0, .95, 66, 14, 7.5, 3, .2, .46); limb(roots, 0, Math.PI - .95, 66, 14, 7.5, 3, -.2, .46); limb(roots, 0, Math.PI / 2 + .05, 58, 14, 7, 2, 0, .44);
    var ends = crown.filter(function (p) { return p.far > 128 && p.w < 6; }), fruit = [];
    ends.slice().sort(function (a, b) { return (a.x * 3.7 + a.y) % 7 - (b.x * 3.7 + b.y) % 7; }).forEach(function (p) { if (fruit.length < 9 && fruit.every(function (f) { return Math.hypot(f.x - p.x, f.y - p.y) > 60; })) { p.glow = 0; fruit.push(p); } });
    // the leaves: a solid crown against the sunset, built from small leaves gathered around the ends of the limbs
    var clumps = []; crown.forEach(function (p, i) { var many = p.end ? 80 : p.far > 112 ? 7 : 0, wide = p.end ? 33 : 20; for (var k = 0; k < many; k++) { var a = random() * 6.28, d = Math.pow(random(), .62) * wide; clumps.push([p.x + Math.cos(a) * d * 1.12, p.y - 4 + Math.sin(a) * d * .8, 1.5 + random() * 3.1 * (1.25 - d / wide * .7), random() * 3.1]); } });
    var tips = []; roots.forEach(function (p, i) { if (p.end) tips.push(i); });
    return { crown: crown, roots: roots, fruit: fruit, clumps: clumps, tips: tips, high: Math.max.apply(0, crown.map(function (p) { return p.far; })), deep: Math.max.apply(0, roots.map(function (p) { return p.far; })) };
  }

  // ---------- the land ----------
  function roll(x, r, time) { var u = x / Math.max(W, 900), s = 1.3 + r * .23 + time * r * .0035; return Math.sin(u * 5.1 + s) + .55 * Math.sin(u * 10.7 + s * 2.3) + .3 * Math.sin(u * 19 + s * .7); }
  // height of row r at x. Row 0 is the skyline the tree stands on, and it levels out under the tree.
  function row(x, r, time) { var t = r / 13, a = (W < 700 ? 9 : 15) * (.8 + t * 1.5), y = ground + (H - ground) * Math.pow(t, 1.45) + a * (roll(x, r, time) - (r ? 0 : roll(S.x, 0, 0))); return y; }
  function peaks(c, base, tall, color, edge, shift, sharpness) {
    c.beginPath(); c.moveTo(-10, H); var pts = [];
    for (var x = -10; x <= W + 10; x += 4) { var u = x / 520 + shift, y = 0, a = 1, f = 1; for (var o = 0; o < 5; o++) { y += a * (1 - Math.abs(Math.sin(u * f * 1.7 + o * 1.9 + shift))); a *= .46; f *= 2.07; } y = base - tall * Math.pow(y / 1.8, sharpness); pts.push([x, y]); c.lineTo(x, y); }
    c.lineTo(W + 10, H); c.closePath(); c.fillStyle = color; c.fill(); c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = edge; c.lineWidth = 1.4; c.stroke();
  }
  function paintSky() {
    var c = sky.p, g; c.setTransform(sharp, 0, 0, sharp, 0, 0); c.clearRect(0, 0, W, H);
    g = c.createLinearGradient(0, ground - 250, 0, ground + 30); g.addColorStop(0, rgb(CORAL, 0)); g.addColorStop(.35, rgb(CORAL, .1)); g.addColorStop(.7, rgb(CORAL, .42)); g.addColorStop(.9, rgb([246, 118, 88], .8)); g.addColorStop(1, rgb(PEACH, 1)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // the sun sits low behind the tree
    var far = 390 * Math.max(.66, S.size), up = ground - 120 * S.size; g = c.createRadialGradient(S.x, up, 0, S.x, up, far); g.addColorStop(0, rgb([255, 190, 142], .95)); g.addColorStop(.28, rgb([255, 158, 106], .78)); g.addColorStop(.52, rgb([240, 104, 82], .5)); g.addColorStop(.78, rgb(CORAL, .16)); g.addColorStop(1, rgb(CORAL, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    peaks(c, ground + 14, W < 700 ? 66 : 104, "#7A3B38", rgb([255, 190, 150], .55), .35, 1.25); peaks(c, ground + 22, W < 700 ? 40 : 62, "#4A2C2F", rgb(PEACH, .5), 2.1, 1.2);
  }
  function paintLand(c, time, grown) {
    for (var r = 0; r < 14; r++) {
      var t = r / 13, x; c.beginPath(); c.moveTo(-10, H + 10); for (x = -10; x <= W + 14; x += 12) c.lineTo(x, row(x, r, time)); c.lineTo(W + 14, H + 10); c.closePath(); c.fillStyle = rgb([Math.round(36 - 14 * t), Math.round(34 - 11 * t), Math.round(38 - 12 * t)]); c.fill();
      c.beginPath(); for (x = -10; x <= Math.min(W + 14, grown * (W + 30)); x += 12) x < 0 ? c.moveTo(x, row(x, r, time)) : c.lineTo(x, row(x, r, time));
      if (r % 3 == 0) { c.strokeStyle = rgb(mix(PEACH, CORAL, t * 1.3), .95 - .5 * t); c.lineWidth = r ? 1.7 : 2.2; } else { c.strokeStyle = rgb([140, 155, 175], .3); c.lineWidth = 1; } c.stroke();
    }
  }
  function at(p) { return [S.x + p.x * S.size, ground + p.y * S.size]; }
  function limbs(c, list, limit, color, extra) { c.lineCap = "round"; list.forEach(function (p) { if (p.up < 0 || p.far > limit) return; var a = at(list[p.up]), b = at(p); c.strokeStyle = rgb(color(p)); c.lineWidth = Math.max(1.3, p.w * S.size) + (extra || 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); }
  function leaves(c, swell) { c.beginPath(); tree.clumps.forEach(function (k) { var b = at({ x: k[0], y: k[1] }), r = k[2] * S.size * swell; c.moveTo(b[0] + r * 1.5 * Math.cos(k[3]), b[1] + r * 1.5 * Math.sin(k[3])); c.ellipse(b[0], b[1], r * 1.5, r * .85, k[3], 0, 7); }); c.fill(); }
  function paintTree(c, grown) {
    var swell = Math.max(0, Math.min(1, (grown - .45) / .5));
    // above the ground the tree is a dark shape against the sun; the foot of the trunk still carries the light from the roots
    var foot = c.createLinearGradient(0, ground, 0, ground - 62 * S.size); foot.addColorStop(0, rgb(CORAL)); foot.addColorStop(.25, rgb(CORAL, .8)); foot.addColorStop(1, rgb(CORAL, 0));
    limbs(c, tree.crown, grown * tree.high, function () { return NIGHT; });
    c.globalCompositeOperation = "source-atop"; c.fillStyle = foot; c.fillRect(S.x - 60 * S.size, ground - 62 * S.size, 120 * S.size, 100 * S.size); c.globalCompositeOperation = "source-over";
    limbs(c, tree.roots, grown * tree.deep, function (p) { return mix(CORAL, PEACH, p.far / tree.deep * 1.4); });
    c.globalCompositeOperation = "destination-over"; limbs(c, tree.roots, grown * tree.deep, function () { return [24, 24, 28]; }, 3); c.globalCompositeOperation = "source-over";   // a thin dark edge behind the roots keeps them clear of the map lines
    if (swell) { c.fillStyle = rgb(NIGHT); leaves(c, swell); }
  }
  function paintFruit(c, grown) {
    var k = Math.max(0, Math.min(1, (grown - .85) * 7)); if (!k) return;
    tree.fruit.forEach(function (p) { var b = at(p), s = Math.max(4.4, 7.5 * S.size) * k * (1 + p.glow * .14), r = 34 * Math.max(.7, S.size);
      if (p.glow > .02) { var g = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], r); g.addColorStop(0, rgb(PEACH, .65 * p.glow)); g.addColorStop(1, rgb(PEACH, 0)); c.fillStyle = g; c.fillRect(b[0] - r, b[1] - r, r * 2, r * 2); }
      var f = c.createLinearGradient(b[0] - s, b[1] - s, b[0] + s, b[1] + s); f.addColorStop(0, "#E8504A"); f.addColorStop(1, rgb(mix(PEACH, CREAM, p.glow * .6))); c.fillStyle = f; c.beginPath(); c.arc(b[0], b[1], s, 0, 7); c.fill(); });
  }
  // One light: up from a root tip, through the trunk, out to a fruit
  function light(from) {
    var path = [], i = from, up = [], goal = tree.fruit[Math.floor(Math.random() * tree.fruit.length)], j = tree.crown.indexOf(goal);
    while (i >= 0) { path.push(tree.roots[i]); i = tree.roots[i].up; } while (j >= 0) { up.unshift(tree.crown[j]); j = tree.crown[j].up; } lights.push({ path: path.concat(up), below: path.length, at: 0, goal: goal });
  }
  function paintLights(c, pause, now) {
    if (now > nextLight && lights.length < 30) { light(tree.tips[Math.floor(Math.random() * tree.tips.length)]); nextLight = now + 520; } c.lineCap = "butt";
    lights = lights.filter(function (l) { l.at += pause * .03; var a = Math.floor(l.at), n = l.path.length; if (a >= n) l.goal.glow = 1;
      for (var k = 13; k >= 0; k--) { var i = a - k; if (i < 1 || i >= n) continue; var p = at(l.path[i-1]), q = at(l.path[i]); c.strokeStyle = rgb(i < l.below ? CREAM : PEACH, Math.pow(1 - k / 14, 1.6) * .85); c.lineWidth = Math.min(4.2, Math.max(1.6, l.path[i].w * S.size * .5)); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } return a < n + 1; });
    tree.fruit.forEach(function (p) { p.glow *= Math.pow(.9985, pause); });
  }
  function draw(now) {
    if (!born) born = now; var grown = calm ? 1 : Math.min(1, (now - born) / GROW), pause = Math.min(60, now - last), time = calm ? 0 : (now - born) / 1000; grown = 1 - Math.pow(1 - grown, 2); last = now;
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(sky.c, 0, 0); pen.setTransform(sharp, 0, 0, sharp, 0, 0); paintLand(pen, time, grown);
    if (!ready) { wood.p.setTransform(sharp, 0, 0, sharp, 0, 0); wood.p.clearRect(0, 0, W, H); paintTree(wood.p, grown); ready = grown >= 1; }
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(wood.c, 0, 0); pen.setTransform(sharp, 0, 0, sharp, 0, 0); if (ready && !calm) paintLights(pen, pause, now);
    paintFruit(pen, grown);
  }
  function resize() {
    W = hero.clientWidth; H = hero.clientHeight; sharp = Math.min(devicePixelRatio || 1, 2); S = setup(W); ground = H - S.land; if (!tree) tree = grow();
    canvas.style.height = H + "px"; [canvas, sky.c, wood.c].forEach(function (c) { c.width = Math.round(W * sharp); c.height = Math.round(H * sharp); }); paintSky(); ready = false; draw(performance.now());
  }
  // About 30 pictures a second, and only while it's on screen, to save battery
  function frame(now) { if (!onScreen) { running = false; return; } if (now - last > 30) draw(now); requestAnimationFrame(frame); }
  function start() { if (!running && !calm) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  hero.addEventListener("pointerdown", function () { if (ready && !calm) tree.tips.forEach(light); });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero); else { resize(); addEventListener("resize", resize); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; if (onScreen) start(); }).observe(canvas); else start();
})();
