/* =====================================================================
   The landscape under the homepage headline: a mountain range at sunset,
   3D hills made of map lines, and one strong oak whose roots glow from
   inside the ground and fade into it. The map lines keep flowing across the hills. Every few
   seconds a wave of color rolls out from the tree. The land lights up
   under the cursor, and a tap or click sends a wave from that spot and a
   rush of light up the roots. Light in the roots makes the fruit glow.
   Used by index.html. The space it sits in is set by .hero in
   graphite.css, section 4. Phones and browsers that can't draw in 3D get
   flat map lines instead. If this file can't run, a plain sunset shows.
   ===================================================================== */
(function () {
  var hero = document.querySelector(".hero"); if (!hero) return;
  var canvas = document.createElement("canvas"), pen = canvas.getContext("2d"); if (!pen) return;
  canvas.className = "hero-land"; canvas.setAttribute("aria-hidden", "true"); hero.appendChild(canvas);
  function layer() { var c = document.createElement("canvas"); return { c: c, p: c.getContext("2d") }; }
  var sky = layer(), wood = layer();                      // drawn once and reused, so each frame is cheap
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, GROW = 2400;
  var W, H, sharp, S, tree, ground, lights = [], nextLight = 0, born = 0, last = 0, ready = false, running = false, onScreen = true, quality = 1, slow = 0;

  /* Where things sit. x = the tree's spot in pixels, size = how big it is, land = height of the ground above the bottom edge.
     On wide screens the tree stands to the right of the words. On narrower ones it stands under the button. */
  function setup(w) {
    if (w < 700) return { x: w / 2, size: .58, land: 172 }; if (w < 1200) return { x: w / 2, size: .66, land: 190 };
    var size = Math.min(1.08, .82 + (w - 1200) / 240 * .18); return { x: Math.max(w / 2 + 318 + 157 * size, w * .79), size: size, land: 205 };
  }

  var CORAL = [232, 80, 74], PEACH = [255, 163, 108], CREAM = [255, 206, 168], SAND = [246, 240, 232], NIGHT = [22, 20, 24];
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
    seed = 11; var up = -Math.PI / 2, crown = [{ x: 0, y: 4, up: -1, w: 50, far: 0 }], roots = [{ x: 0, y: -4, up: -1, w: 30, far: 0 }];
    // trunk: wide at the foot, straight and solid
    for (var i = 1; i <= 16; i++) crown.push({ x: Math.sin(i / 7) * 2.5, y: 4 - i * 5.4, up: i - 1, w: 20 + 30 * Math.pow(1 - i / 16, 3.4), far: i * 5.4 });
    limb(crown, 16, up - .04, 80, 17, 10, 3, .08, .5); limb(crown, 13, up - .86, 70, 14, 8.5, 3, .42, .48); limb(crown, 14, up + .84, 72, 14, 8.5, 3, -.4, .48);
    limb(crown, 11, up - 1.18, 58, 9.5, 5.5, 2, .5, .46); limb(crown, 12, up + 1.2, 56, 9.5, 5.5, 2, -.52, .46);
    // six strong roots in a fan that never cross, each with one small side root that fades into the soil, plus a short one in front
    var strong = []; [[.2, 150, -.12], [.5, 158, -.36], [.94, 146, -.74]].forEach(function (f) { [1, -1].forEach(function (d) {
      var turn = function (a) { return d > 0 ? a : Math.PI - a; }, first = roots.length; limb(roots, 0, turn(f[0]), f[1] * (d > 0 ? 1 : 1.06), 17, 1.5, 0, f[2] * d, 0); strong.push(roots.length - 1);
      limb(roots, first + 11, turn(f[0] + .5), 34, 6.5, 2, 0, -.2 * d, 0); for (var n = strong[strong.length - 1] + 1; n < roots.length; n++) roots[n].small = true;
    }); });
    limb(roots, 0, Math.PI / 2 + .12, 62, 13, 3, 0, -.25, 0);
    var ends = crown.filter(function (p) { return p.far > 128 && p.w < 6; }), fruit = [];
    ends.slice().sort(function (a, b) { return (a.x * 3.7 + a.y) % 7 - (b.x * 3.7 + b.y) % 7; }).forEach(function (p) { if (fruit.length < 9 && fruit.every(function (f) { return Math.hypot(f.x - p.x, f.y - p.y) > 60; })) { p.glow = 0; fruit.push(p); } });
    // the leaves: a solid crown against the sunset, built from small leaves gathered around the ends of the limbs
    var clumps = []; crown.forEach(function (p, i) { var many = p.end ? 80 : p.far > 112 ? 7 : 0, wide = p.end ? 33 : 20; for (var k = 0; k < many; k++) { var a = random() * 6.28, d = Math.pow(random(), .62) * wide; clumps.push([p.x + Math.cos(a) * d * 1.12, p.y - 4 + Math.sin(a) * d * .8, 1.5 + random() * 3.1 * (1.25 - d / wide * .7), random() * 3.1]); } });
    roots.forEach(function (p) { p.tail = 0; }); for (var n = roots.length - 1; n > 0; n--) { var q = roots[roots[n].up]; q.tail = Math.max(q.tail, roots[n].tail + roots[n].far - q.far); }      // how much root is left before the tip, so every tip can fade into the earth
    var tips = [], joins = []; roots.forEach(function (p, i) { if (p.end) tips.push(i); });
    joins = strong;   // the strong roots run on into the map lines
    joins.forEach(function (i) { for (var k = i, n = 0; k > 0 && n < 26; n++, k = roots[k].up) roots[k].tail = 200; });
    return { crown: crown, roots: roots, fruit: fruit, clumps: clumps, tips: tips, joins: joins, high: Math.max.apply(0, crown.map(function (p) { return p.far; })), deep: Math.max.apply(0, roots.map(function (p) { return p.far; })) };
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
    var foot = (land3d ? view.skyline : ground) + 12; peaks(c, foot, W < 700 ? 62 : 86, "#7A3B38", rgb([255, 190, 150], .55), .35, 1.25); peaks(c, foot + 8, W < 700 ? 38 : 54, "#4A2C2F", rgb(PEACH, .5), 2.1, 1.2);
  }
  function paintLand(c, time, grown) {
    for (var r = 0; r < 14; r++) {
      var t = r / 13, x; c.beginPath(); c.moveTo(-10, H + 10); for (x = -10; x <= W + 14; x += 12) c.lineTo(x, row(x, r, time)); c.lineTo(W + 14, H + 10); c.closePath(); c.fillStyle = rgb([Math.round(36 - 14 * t), Math.round(34 - 11 * t), Math.round(38 - 12 * t)]); c.fill();
      c.beginPath(); for (x = -10; x <= Math.min(W + 14, grown * (W + 30)); x += 12) x < 0 ? c.moveTo(x, row(x, r, time)) : c.lineTo(x, row(x, r, time));
      if (r % 3 == 0) { c.strokeStyle = r ? rgb([190, 182, 180], .42) : rgb(PEACH, .8); c.lineWidth = 1.5; } else { c.strokeStyle = rgb([140, 155, 175], .3); c.lineWidth = 1; } c.stroke();
    }
  }
  // ---------- the land in 3D ----------
  // Height of the ground at any spot (x = left and right, z = distance away). The same math runs here and in the drawing code below,
  // so the tree always stands on the ground. The mountains behind it are painted in paintSky.
  var HEIGHT = [
    "float hills(vec2 p){p+=.9*sin(p.yx*.33+vec2(.4,1.7));",
    " return 1.35*(.34*sin(p.x*.23+p.y*.11+1.3)+.27*sin(p.x*-.17+p.y*.31+4.1)+.14*sin(p.x*.47-p.y*.29+2.2)+.05*sin(p.x*.71+p.y*.63+.7));}",
    "float far(float z){return smoothstep(45.,112.,z);}",
    "float level_(float z){return mix(.0,rest,smoothstep(12.,60.,z));}",
    "vec2 onMap(vec2 p){return vec2(mapSize.x*.5+lens*p.x/p.y,mapSize.y-skyline-lens*(eye-level_(p.y))/p.y)/mapSize;}",   // the root map is laid over the ground, so roots follow every rise and dip
    // around the roots the hills settle into one gentle slope, so the roots can follow it without a break
    "float ground_(vec2 p){float k=length(p-tree)/9.,side=(p.x/p.y-tree.x/tree.y)*lens/spread,near_=exp(-side*side*side*side)*smoothstep(5.,9.,p.y),h=hills(p);",
    " h=mix(h,level_(p.y)+.42*hills(p*vec2(1.5,.8)+3.),near_*.93*(1.-smoothstep(60.,80.,p.y)));return mix(h,rest,exp(-k*k*2.));}"
  ].join("\n");
  function hillsAt(x, z) { var a = x + .9 * Math.sin(z * .33 + .4), b = z + .9 * Math.sin(x * .33 + 1.7); return 1.35 * (.34 * Math.sin(a * .23 + b * .11 + 1.3) + .27 * Math.sin(a * -.17 + b * .31 + 4.1) + .14 * Math.sin(a * .47 - b * .29 + 2.2) + .05 * Math.sin(a * .71 + b * .63 + .7)); }
  var EYE = 2.2, NEAR = 5, FAR = 118, COLS = 230, ROWS = 150, land3d = null, view = {}, waves = [[0, 0, -99], [0, 0, -99]], nextWave = 3.4, mouse = { x: 0, z: 0, on: 0, want: 0 };
  function build3d() {
    var c = document.createElement("canvas"), gl = c.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;
    var program = gl.createProgram();
    [[gl.VERTEX_SHADER, ["precision highp float;attribute vec2 spot;uniform vec2 size,tree,mapSize;uniform float lens,eye,skyline,near,far_,rest,grown,spread;uniform sampler2D glow;varying vec3 world;", HEIGHT,
      "void main(){float z=near*pow(far_/near,spot.y),x=spot.x*(size.x*.5+30.)*z/lens,h=ground_(vec2(x,z));world=vec3(x,h,z);h+=texture2D(glow,onMap(vec2(x,z))).r*.42*grown;",
      " vec2 px=vec2(size.x*.5+lens*x/z,skyline+lens*(eye-h)/z);gl_Position=vec4(px.x/size.x*2.-1.,1.-px.y/size.y*2.,spot.y*1.8-.9,1.);}"].join("\n")],
     [gl.FRAGMENT_SHADER, ["#extension GL_OES_standard_derivatives : enable\nprecision highp float;varying vec3 world;uniform vec2 tree,mapSize;uniform float time,lens,eye,grown,rest,skyline,dots,spread;uniform sampler2D roots,glow,tube;uniform vec3 waveA,waveB,mouse;", HEIGHT,
      // turns height into thin map lines
      "float line(float v,float w){float d=fwidth(v);return (1.-smoothstep(d*w*.5,d*(w*.5+1.),abs(fract(v-.5)-.5)))*(1.-smoothstep(.35,.9,d));}",
      "float ring(vec3 w){float t=time-w.z;if(t<0.||t>7.)return 0.;float a=length((world.xz-w.xy)*vec2(1.,.8)),b=a-t*7.5;return exp(-b*b*.14)*exp(-t*.42)*smoothstep(0.,.25,t);}",
      "void main(){vec2 p=world.xz;float f=far(p.y),h=ground_(p),e=.05+.012*p.y;",
      " vec3 n=normalize(vec3(h-ground_(p+vec2(e,0.)),e,h-ground_(p+vec2(0.,e))));vec3 toEye=normalize(vec3(-world.x,eye-h,-p.y));",
      " vec2 uv=onMap(p);vec4 wood=texture2D(roots,uv);float soft=texture2D(glow,uv).r,age=wood.g/max(wood.r,.01),up=smoothstep(age-.06,age+.01,grown*1.08),warm=soft*smoothstep(0.,1.,grown),round_=texture2D(tube,uv).r*up;",
      " float level=h*mix(mix(11.,5.6,smoothstep(7.,34.,p.y)),2.2,f)-time*.11,thin=line(level,.7),bold=line(level/4.,1.25);",
      " vec3 sunset=mix(vec3(.91,.314,.29),vec3(1.,.64,.42),smoothstep(-1.,1.,p.x/p.y*2.2+.2*sin(p.y*.3)));",
      " float rim=pow(1.-clamp(dot(n,toEye),0.,1.),3.),slope=clamp(n.z*.9+n.x*sign(tree.x-p.x)*.5,0.,1.);",       // crests catch the sunset, and so do slopes that face it
      " vec3 c=mix(vec3(.098,.102,.118),vec3(.15,.125,.14),smoothstep(8.,45.,p.y));",
      " c+=sunset*(rim*.2+slope*.1)*smoothstep(4.,30.,p.y);",
      " float show=1.-.94*smoothstep(26.,84.,p.y);c=mix(c,vec3(.29,.172,.184),f);",
      " c+=vec3(.96,.94,.91)*thin*.09*show;",
      " c=mix(c,vec3(.66,.63,.63),bold*.36*show);",
      " float wave=ring(waveA)*.8+ring(waveB)*1.25,hover=mouse.z*exp(-dot(p-mouse.xy,p-mouse.xy)/(6.+p.y*p.y*.022));",
      " c=mix(c,mix(sunset,vec3(1.,.75,.54),.45),clamp(wave*(thin*.85+bold*1.1+.1),0.,.95));c=mix(c,sunset,clamp(hover*(thin*.75+bold*.9+.09),0.,.9));",
      // The roots are part of the ground. Each one is a rounded ridge lit by the sun behind it. Soil covers its edges, more in some
      // places than others, so it rises and sinks as it goes. The earth is banked up beside it, bright on the sunny side and dark on the other.
      " vec2 px=vec2(0.,1.6)/mapSize;float tail=wood.b/max(wood.r,.01),slopeY=(texture2D(tube,uv+px).r-texture2D(tube,uv-px).r),lit=clamp(.5-slopeY*1.15,0.,1.);",
      " vec2 q=p*vec2(1.9,.8);float rough=.5+.32*hills(q*1.7+vec2(9.,3.))+.3*hills(q*4.1+2.),cover=clamp(rough*(.3+age*.75)+age*.12-.1,0.,.93)+(1.-smoothstep(0.,.8,tail))*.55;",
      " float seen=wood.r*up*smoothstep(cover,cover+.34,round_+.05)*smoothstep(0.,.55,tail)*(1.-.3*age);",
      " vec2 wide=vec2(0.,5.)/mapSize;float bank=(texture2D(glow,uv+wide).r-texture2D(glow,uv-wide).r)*grown;",
      " c+=sunset*clamp(-bank,0.,1.)*.62;c*=1.-clamp(bank*1.5,0.,.62);",
      " vec3 ember=mix(vec3(.91,.314,.29),vec3(1.,.64,.42),clamp(age*1.3,0.,1.)),bark=mix(vec3(.13,.085,.095),ember*.92,smoothstep(.04,.3,age));",
      " vec3 skin=min(bark*mix(.3,1.,lit)+ember*pow(lit,4.)*.42*(1.-.75*age),ember*1.08);",
      " c+=ember*warm*warm*(.1+.2*wood.r*(1.-seen))*up;c=mix(c,skin,seen);c+=vec3(1.,.86,.76)*(thin*.12+bold*.22)*seen;c+=vec3(1.,.8,.62)*wave*seen*.3;",
      " gl_FragColor=vec4(min(c,1.),1.);}"].join("\n")]].forEach(function (part) { var s = gl.createShader(part[0]); gl.shaderSource(s, part[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && window.console) console.warn("hero-land", gl.getShaderInfoLog(s)); gl.attachShader(program, s); });
    gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null; gl.useProgram(program); gl.enable(gl.DEPTH_TEST);
    var spots = new Float32Array((COLS + 1) * (ROWS + 1) * 2), faces = new Uint16Array(COLS * ROWS * 6), n = 0, y, x, k;
    for (y = 0; y <= ROWS; y++) for (x = 0; x <= COLS; x++) { spots[n++] = x / COLS * 2 - 1; spots[n++] = y / ROWS; }
    for (n = 0, y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) { k = y * (COLS + 1) + x; faces[n++] = k; faces[n++] = k + 1; faces[n++] = k + COLS + 1; faces[n++] = k + 1; faces[n++] = k + COLS + 2; faces[n++] = k + COLS + 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, spots, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
    var a = gl.getAttribLocation(program, "spot"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var u = {}; ["size", "tree", "lens", "eye", "skyline", "near", "far_", "time", "waveA", "waveB", "mouse", "grown", "roots", "glow", "tube", "mapSize", "rest", "dots", "spread"].forEach(function (name) { u[name] = gl.getUniformLocation(program, name); });
    [0, 1, 2].forEach(function (k) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (o) { gl.texParameteri(gl.TEXTURE_2D, o[0], o[1]); }); });
    gl.uniform1i(u.roots, 0); gl.uniform1i(u.glow, 1); gl.uniform1i(u.tube, 2); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    c.addEventListener("webglcontextlost", function () { land3d = null; });
    return { c: c, gl: gl, u: u, count: faces.length };
  }
  // Points the camera so the tree's spot on the ground lands exactly under its trunk
  function aim() {
    view.lens = W < 700 ? 620 : 940; view.z = W < 700 ? 44 : 60; view.x = (S.x - W / 2) * view.z / view.lens;
    var h = view.rest = hillsAt(view.x, view.z) * .25 + .5; view.skyline = ground - view.lens * (EYE - h) / view.z;
    if (!land3d) return; var gl = land3d.gl, u = land3d.u; view.top = Math.max(0, Math.floor(view.skyline - 150));   // only the land is drawn in 3D, not the sky
    land3d.c.width = canvas.width; land3d.c.height = Math.round((H - view.top) * sharp); gl.viewport(0, 0, land3d.c.width, land3d.c.height);
    gl.uniform2f(u.size, W, H - view.top); gl.uniform2f(u.mapSize, W, H - view.top); gl.uniform1f(u.rest, view.rest); gl.uniform1f(u.spread, 330 * S.size); gl.uniform2f(u.tree, view.x, view.z); gl.uniform1f(u.lens, view.lens); gl.uniform1f(u.eye, EYE); gl.uniform1f(u.skyline, view.skyline - view.top); gl.uniform1f(u.near, NEAR); gl.uniform1f(u.far_, FAR);
  }
  // Hands the roots to the land drawing as two pictures: the roots themselves (red = root, green = how far from the trunk, blue = how close to a tip) and a soft blur of them
  function bury() {
    if (!land3d) return; var gl = land3d.gl, a = layer(), b = layer(), w = canvas.width, h = land3d.c.height;
    a.c.width = w; a.c.height = h; a.p.setTransform(sharp, 0, 0, sharp, 0, -view.top * sharp); limbs(a.p, tree.roots, 1e9, function (p) { return [255, Math.round(p.far / tree.deep * 255), Math.round(Math.min(1, p.tail / 78) * 255)]; });
    function base(c, color, part) { c.fillStyle = rgb(color); c.beginPath(); c.ellipse(S.x, ground + 1, 21 * S.size * part, 8 * S.size * part, 0, 0, 7); c.fill(); }      // the foot of the trunk swells out of the ground
    base(a.p, [255, 0, 255], 1);
    // the rounded shape of each root: brighter toward the middle
    var tube = layer(); tube.c.width = w; tube.c.height = h; tube.p.setTransform(sharp, 0, 0, sharp, 0, -view.top * sharp); tube.p.fillStyle = "#000"; tube.p.fillRect(0, 0, W, H);
    for (var ring = 0; ring < 9; ring++) limbs(tube.p, tree.roots, 1e9, function () { var v = Math.round(255 * Math.sqrt(1 - Math.pow(1 - (ring + 1) / 9, 2))); return [v, v, v]; }, 0, 1 - ring / 9);
    for (ring = 0; ring < 9; ring++) { var v = Math.round(255 * Math.sqrt(1 - Math.pow(1 - (ring + 1) / 9, 2))); tube.p.globalCompositeOperation = "lighten"; base(tube.p, [v, v, v], 1 - ring / 9); }
    // the blur: shrink the picture, then average each dot with its neighbors three times, across and then down
    var bw = b.c.width = Math.ceil(w / (5 * sharp)), bh = b.c.height = Math.ceil(h / (5 * sharp)); b.p.imageSmoothingQuality = "high"; b.p.drawImage(a.c, 0, 0, bw, bh);
    var picture = b.p.getImageData(0, 0, bw, bh), dots = new Float32Array(bw * bh), next = new Float32Array(bw * bh), n, x, y, k, pass, sum;
    for (n = 0; n < dots.length; n++) dots[n] = picture.data[n * 4 + 3] / 255;
    for (pass = 0; pass < 6; pass++) { for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) { for (sum = 0, k = -3; k <= 3; k++) sum += pass % 2 ? dots[Math.max(0, Math.min(bh - 1, y + k)) * bw + x] : dots[y * bw + Math.max(0, Math.min(bw - 1, x + k))]; next[y * bw + x] = sum / 7; } var swap = dots; dots = next; next = swap; }
    view.swell = { dots: dots, w: bw, h: bh };
    for (n = 0; n < dots.length; n++) { picture.data[n * 4] = Math.min(255, dots[n] * 420); picture.data[n * 4 + 3] = 255; } b.p.putImageData(picture, 0, 0);
    [a, b, tube].forEach(function (l, k) { gl.activeTexture(gl.TEXTURE0 + k); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.c); }); gl.uniform1f(land3d.u.dots, sharp); settle(); table();
  }
  // Finds where every point of every root really ends up on the hills, so the moving lights stay inside the roots
  function rise(z) { var t = Math.max(0, Math.min(1, (z - 12) / 48)); return view.rest * t * t * (3 - 2 * t); }
  function smooth(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  function groundAt(x, z) { var k = Math.hypot(x - view.x, z - view.z) / 9, side = Math.pow((x / z - view.x / view.z) * view.lens / (330 * S.size), 4), h = hillsAt(x, z), t = Math.exp(-side) * smooth(5, 9, z) * .93 * (1 - smooth(60, 80, z)); h += (rise(z) + .42 * hillsAt(x * 1.5 + 3, z * .8 + 3) - h) * t; return h + (view.rest - h) * Math.exp(-k * k * 2); }
  function swellAt(x, y) { var g = view.swell, i = Math.round(x / W * g.w), j = Math.round((y - view.top) / (H - view.top) * g.h); return i < 0 || j < 0 || i >= g.w || j >= g.h ? 0 : Math.min(1, g.dots[j * g.w + i] * 1.65) * .42; }
  function settle() {
    tree.roots.forEach(function (p) { var f = at(p), want = f[1] - view.skyline, a = NEAR, b = FAR, i, z; for (i = 0; i < 26; i++) { z = (a + b) / 2; if (view.lens * (EYE - rise(z)) / z > want) a = z; else b = z; }
      var x = (f[0] - W / 2) * z / view.lens, y = view.skyline + view.lens * (EYE - groundAt(x, z) - swellAt(f[0], f[1])) / z, hidden = false;
      for (i = 1; i < 40 && !hidden; i++) { var n = z - (z - NEAR) * i / 40; if (view.skyline + view.lens * (EYE - groundAt(x * n / z, n)) / n < y - 3) hidden = true; }
      p.spot = [f[0], y]; p.show = hidden ? 0 : Math.max(.12, Math.min(1, p.tail / 60)); });
  }
  // ---------- where the roots become map lines ----------
  // Every joined root tip runs on across the ground until it meets one of the moving map lines, then travels along it.
  // It holds on to that line as the line moves. When the line has moved too far away, it lets go and takes the next one.
  var ties = [], STEP = 5, LONG = 190, tieAge = 0;
  function depthAt(y) { var d = view.depth, i = Math.max(0, Math.min(d.length - 1.01, (y - view.skyline) * 2)), k = Math.floor(i); return d[k] + (d[k + 1] - d[k]) * (i - k); }
  function levelAt(u, v) { var z = depthAt(v), x = (u - W / 2) * z / view.lens, near = 11 + (5.6 - 11) * smooth(7, 34, z), f = smooth(45, 112, z); return groundAt(x, z) * (near + (2.2 - near) * f); }
  function onGround(u, v) { var z = depthAt(v), x = (u - W / 2) * z / view.lens, y = view.skyline + view.lens * (EYE - groundAt(x, z) - swellAt(u, v)) / z, seen = 1; for (var i = 1; i < 12; i++) { var n = z + (Math.max(NEAR, z * .45) - z) * i / 12; if (view.skyline + view.lens * (EYE - groundAt(x * n / z, n)) / n < y - 4) { seen = 0; break; } } return { spot: [u, y], show: seen }; }
  function table() { view.depth = []; for (var y = 0; y <= (H - view.skyline + 80) * 2; y++) { var a = NEAR * .6, b = FAR, z, i; for (i = 0; i < 22; i++) { z = (a + b) / 2; if (view.lens * (EYE - rise(z)) / z > y / 2) a = z; else b = z; } view.depth.push(z); } }
  function heading(i) { var a = tree.roots[i], b = a; for (var k = 0; k < 7 && b.up >= 0; k++) b = tree.roots[b.up]; var p = at(a), q = at(b); return Math.atan2(p[1] - q[1], p[0] - q[0]); }
  function trace(tie, time) {
    var p = at(tree.roots[tie.tip]), u = p[0], v = p[1], a = tie.angle, out = [], goal = tie.line * 4 + time * .11, k;
    for (k = 0; k < LONG; k++) {
      var gx = (levelAt(u + 2, v) - levelAt(u - 2, v)) / 4, gy = (levelAt(u, v + 2) - levelAt(u, v - 2)) / 4, g = Math.hypot(gx, gy) || 1e-6, off = goal - levelAt(u, v), tx = -gy / g, ty = gx / g, hold = smooth(0, 24, k), pull;
      if (tx * tie.side < 0) { tx = -tx; ty = -ty; } pull = Math.max(-1.3, Math.min(1.3, off / g / 22));
      var dx = tx + gx / g * pull, dy = ty + gy / g * pull, l = Math.hypot(dx, dy) || 1, wx = Math.cos(a) * (1 - hold) + dx / l * hold, wy = Math.sin(a) * (1 - hold) + dy / l * hold, w = Math.atan2(wy, wx), turn = Math.atan2(Math.sin(w - a), Math.cos(w - a));
      a += Math.max(-.09, Math.min(.09, turn)); if (k > 24 && Math.cos(a) * tie.side < -.1) break; u += Math.cos(a) * STEP; v += Math.sin(a) * STEP; if (v < view.skyline + 14 || v > H + 60 || u < -40 || u > W + 40) break;
      out.push(onGround(u, v));
    }
    return out;
  }
  // the flat version for slow devices: ease from the root tip onto the nearest bright line
  function traceFlat(tie, time) { var p = at(tree.roots[tie.tip]), best = 3, gap = 1e9, out = [], r, k; for (r = 3; r < 14; r += 3) { var d = Math.abs(row(p[0] + tie.side * 90, r, 0) - p[1] - 26); if (d < gap) { gap = d; best = r; } } for (k = 1; k < LONG; k++) { var t = smooth(0, 34, k), dir = Math.cos(tie.angle) * (1 - t) + tie.side * t, x = (out.length ? out[out.length - 1].spot[0] : p[0]) + dir * STEP, y = p[1] + Math.sin(tie.angle) * STEP * Math.min(k, 14); out.push({ spot: [x, y + (row(x, best, time) - y) * t], show: 1 }); } return out; }
  function tidy(path, others) {
    for (var k = 0; k < path.length; k++) { var p = path[k]; if (p.show < .5) break; if (k > 3 && others.some(function (o) { return o.some(function (q, n) { return Math.abs(q.spot[0] - p.spot[0]) < 6 && Math.abs(q.spot[1] - p.spot[1]) < 5; }); })) { k++; break; } }
    return path.slice(0, k);
  }
  function reach_(tie, others) { var full = tidy(tie.path, others), goal = Math.min(full.length, tie.goal || full.length); tie.shown = tie.shown == null ? goal : tie.shown + Math.max(-3, Math.min(3, goal - tie.shown)); return tie.path.slice(0, Math.round(tie.shown)); }
  function roots_(tie) { var list = [], i = tie.tip; for (var n = 0; n < 16 && i > 0; n++) { list.push({ spot: land3d ? tree.roots[i].spot : at(tree.roots[i]) }); i = tree.roots[i].up; } return list; }
  function pickLine(tie, time) { var p = at(tree.roots[tie.tip]), here = levelAt(p[0] + Math.cos(tie.angle) * 45 + tie.side * 30, Math.min(H + 40, p[1] + Math.sin(tie.angle) * 45)); return Math.round((here - time * .11) / 4 - .2); }
  function join(time) {
    ties = tree.joins.map(function (i) { var a = heading(i), t = { tip: i, angle: a, side: Math.cos(a) + tree.roots[i].x * .004 < 0 ? -1 : 1, fade: 1, old: null }; if (land3d) t.line = pickLine(t, time); t.path = land3d ? trace(t, time) : traceFlat(t, time); return t; });
  }
  function hold(time, pause) {
    tieAge += pause; if (tieAge < 28) return;
    ties.forEach(function (t) {
      if (!land3d) { t.path = ease(t.path, traceFlat(t, time), t); return; }
      var line = pickLine(t, time), fresh = false; if (t.fade >= 1 && Math.abs(line - t.line) >= 1) { t.old = { tip: t.tip, angle: t.angle, side: t.side, line: t.line, path: t.path, far: t.far, shown: t.shown, goal: t.goal }; t.far = 0; t.shown = null; t.goal = 0; t.line = line; t.fade = 0; fresh = true; }
      t.fade = Math.min(1, t.fade + tieAge / 2600); if (t.old) { if (t.fade >= 1) t.old = null; else t.old.path = ease(t.old.path, trace(t.old, time), t.old); } t.path = fresh ? trace(t, time) : ease(t.path, trace(t, time), t);
    }); tieAge = 0;
  }
  // when a line changes shape suddenly, the strand slides to its new place instead of jumping
  function ease(old, now, tie) { tie.goal = now.length; return now.map(function (p, k) { var o = old[k]; return o ? { spot: [o.spot[0] + (p.spot[0] - o.spot[0]) * .14, o.spot[1] + (p.spot[1] - o.spot[1]) * .14], show: p.show } : p; }).concat(old.slice(now.length, Math.max(now.length, Math.ceil(tie.shown || 0)))); }
  function paintTies(c, grown) {
    var out = Math.max(0, Math.min(1, (grown - .75) * 4)); if (!out) return; c.lineCap = c.lineJoin = "round";
    function strand(tie, path, strength) {
      var up = [], i = tie.tip, n, k; for (n = 0; n < 9 && i > 0; n++) { up.unshift(tree.roots[i]); i = tree.roots[i].up; }
      // one unbroken stroke, bright where it leaves the root and fading out along the map line
      var all = up.map(function (p) { return { spot: land3d ? p.spot : at(p), show: land3d ? p.show : 1 }; }).concat(path), from = all[0].spot, far = 40, on = false;
      all.forEach(function (p) { far = Math.max(far, Math.hypot(p.spot[0] - from[0], p.spot[1] - from[1])); }); tie.far = tie.far ? tie.far + (far - tie.far) * .05 : far;
      var g = c.createRadialGradient(from[0], from[1], 0, from[0], from[1], tie.far * out + 1); g.addColorStop(0, rgb(PEACH, 0)); g.addColorStop(.1, rgb(PEACH, .9 * strength)); g.addColorStop(.66, rgb(mix(PEACH, CORAL, .6), .82 * strength)); g.addColorStop(1, rgb(CORAL, 0));
      c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); all.forEach(function (p) { if (p.show < .5) { on = false; return; } if (on) c.lineTo(p.spot[0], p.spot[1]); else c.moveTo(p.spot[0], p.spot[1]); on = true; }); c.stroke();
    }
    var laid = ties.map(roots_);
    ties.forEach(function (t, i) { var others = laid.filter(function (o, n) { return n != i; }); t.seen = reach_(t, others); if (t.old) strand(t.old, reach_(t.old, others), 1 - t.fade); strand(t, t.seen, t.fade); laid.push(t.seen); });
  }
  // Which spot on the ground is under the cursor
  function spotAt(event) { var box = canvas.getBoundingClientRect(), y = event.clientY - box.top - view.skyline, z = y < 8 ? 90 : Math.min(90, view.lens * EYE / y); return { x: (event.clientX - box.left - W / 2) * z / view.lens, z: z, ground: y > 0 }; }
  function paint3d(time, pause, grown) {
    var gl = land3d.gl, u = land3d.u; gl.uniform1f(u.grown, grown); if (!calm && time > nextWave) { waves[0] = [view.x, view.z, time]; nextWave = time + 8; } mouse.on += (mouse.want - mouse.on) * Math.min(1, pause * .006);
    gl.uniform1f(u.time, time); gl.uniform3f(u.waveA, waves[0][0], waves[0][1], waves[0][2]); gl.uniform3f(u.waveB, waves[1][0], waves[1][1], waves[1][2]); gl.uniform3f(u.mouse, mouse.x, mouse.z, mouse.on);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, land3d.count, gl.UNSIGNED_SHORT, 0);
  }
  function at(p) { return [S.x + p.x * S.size, ground + p.y * S.size]; }
  function limbs(c, list, limit, color, extra, part) { c.lineCap = "round"; list.forEach(function (p) { if (p.up < 0 || p.far > limit) return; var a = at(list[p.up]), b = at(p); c.strokeStyle = rgb(color(p)); c.lineWidth = (Math.max(1.3, p.w * S.size) + (extra || 0)) * (part || 1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }); }
  function leaves(c, swell) { c.beginPath(); tree.clumps.forEach(function (k) { var b = at({ x: k[0], y: k[1] }), r = k[2] * S.size * swell; c.moveTo(b[0] + r * 1.5 * Math.cos(k[3]), b[1] + r * 1.5 * Math.sin(k[3])); c.ellipse(b[0], b[1], r * 1.5, r * .85, k[3], 0, 7); }); c.fill(); }
  function paintTree(c, grown) {
    var swell = Math.max(0, Math.min(1, (grown - .45) / .5));
    // above the ground the tree is a dark shape against the sun; the foot of the trunk still carries the light from the roots
    var foot = c.createLinearGradient(0, ground, 0, ground - 62 * S.size); foot.addColorStop(0, rgb(CORAL, .2)); foot.addColorStop(.4, rgb(CORAL, .1)); foot.addColorStop(1, rgb(CORAL, 0));
    limbs(c, tree.crown, grown * tree.high, function () { return NIGHT; });
    c.globalCompositeOperation = "source-atop"; c.fillStyle = foot; c.fillRect(S.x - 60 * S.size, ground - 62 * S.size, 120 * S.size, 100 * S.size); c.globalCompositeOperation = "source-over";
    var melt = c.createLinearGradient(0, ground - 9 * S.size, 0, ground + 5 * S.size); melt.addColorStop(0, "rgba(0,0,0,0)"); melt.addColorStop(1, "#000");      // the foot of the trunk melts into the ground
    c.globalCompositeOperation = "destination-out"; c.fillStyle = melt; c.fillRect(S.x - 60 * S.size, ground - 9 * S.size, 120 * S.size, 60 * S.size); c.globalCompositeOperation = "source-over";
    if (!land3d) limbs(c, tree.roots.map(function (p) { return p.small ? { up: -1, x: p.x, y: p.y } : p; }), grown * tree.deep, function (p) { return mix(mix(CORAL, PEACH, p.far / tree.deep * 1.4), [30, 29, 33], 1 - p.tail / 60); });
    if (swell) { c.fillStyle = rgb(NIGHT); leaves(c, swell); }
  }
  function paintFruit(c, grown) {
    var k = Math.max(0, Math.min(1, (grown - .85) * 7)); if (!k) return;
    tree.fruit.forEach(function (p) { var b = at(p), s = Math.max(4.4, 7.5 * S.size) * k * (1 + p.glow * .14), r = 34 * Math.max(.7, S.size);
      if (p.glow > .02) { var g = c.createRadialGradient(b[0], b[1], 0, b[0], b[1], r); g.addColorStop(0, rgb(PEACH, .65 * p.glow)); g.addColorStop(1, rgb(PEACH, 0)); c.fillStyle = g; c.fillRect(b[0] - r, b[1] - r, r * 2, r * 2); }
      var f = c.createLinearGradient(b[0] - s, b[1] - s, b[0] + s, b[1] + s); f.addColorStop(0, "#E8504A"); f.addColorStop(1, rgb(mix(PEACH, CREAM, p.glow * .6))); c.fillStyle = f; c.beginPath(); c.arc(b[0], b[1], s, 0, 7); c.fill(); });
  }
  // One light: in along a map line, up the root it joins, through the trunk, out to a fruit
  function light(from) {
    var tie = ties.filter(function (t) { return t.tip == from; })[0], reach = tie ? Math.floor((tie.seen || tie.path).length * .62) : 0, path = [], n, i = from, up = [], goal = tree.fruit[Math.floor(Math.random() * tree.fruit.length)], j = tree.crown.indexOf(goal);
    for (n = reach; n >= 0; n--) path.push({ tie: tie, k: n, w: 5 });
    while (i >= 0) { path.push(tree.roots[i]); i = tree.roots[i].up; } while (j >= 0) { up.unshift(tree.crown[j]); j = tree.crown[j].up; } lights.push({ path: path.concat(up), below: path.length, at: 0, goal: goal });
  }
  function real(p) { if (!p.tie) return p; var s = p.tie.path[Math.min(p.k, p.tie.path.length - 1)] || { spot: at(tree.roots[p.tie.tip]), show: 0 }; return { spot: s.spot, show: s.show, w: p.w, free: true }; }
  function paintLights(c, pause, now) {
    if (now > nextLight && lights.length < 30) { light(tree.joins[Math.floor(Math.random() * tree.joins.length)]); nextLight = now + 520; } c.lineCap = "butt";
    lights = lights.filter(function (l) { l.at += pause * .036; var a = Math.floor(l.at), n = l.path.length; if (a >= n) l.goal.glow = 1;
      for (var k = 13.75; k >= 0; k -= .25) { var f = l.at - k, i = Math.floor(f); if (i < 1 || i >= n) continue; f -= i; var one = real(l.path[i-1]), two = real(l.path[i]), buried = land3d && i < l.below && one.spot, loose = l.path[i-1].tie || l.path[i].tie, p = buried || one.free ? one.spot : at(one), q = (buried || two.free) && two.spot ? two.spot : at(two), dx = q[0] - p[0], dy = q[1] - p[1];
        c.strokeStyle = rgb(i < l.below ? CREAM : PEACH, (buried || loose ? one.show == null ? 1 : one.show : 1) * Math.pow(1 - k / 14, 1.5) * Math.min(1, (k + 1) / 4) * (i < l.below ? .5 : .85)); c.lineWidth = Math.min(4.2, Math.max(1.4, two.w * S.size * .45)); c.beginPath(); c.moveTo(p[0] + dx * f, p[1] + dy * f); c.lineTo(p[0] + dx * (f + .26), p[1] + dy * (f + .26)); c.stroke(); } return a < n + 1; });
    tree.fruit.forEach(function (p) { p.glow *= Math.pow(.9985, pause); });
  }
  function draw(now) {
    if (!born) born = now; var grown = calm ? 1 : Math.min(1, (now - born) / GROW), pause = Math.min(60, now - last), time = calm ? 0 : (now - born) / 1000; grown = 1 - Math.pow(1 - grown, 2); last = now;
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(sky.c, 0, 0); if (land3d) { paint3d(time, pause, grown); pen.drawImage(land3d.c, 0, Math.round(view.top * sharp)); } else { pen.setTransform(sharp, 0, 0, sharp, 0, 0); paintLand(pen, time, grown); }
    if (!ready) { wood.p.setTransform(sharp, 0, 0, sharp, 0, 0); wood.p.clearRect(0, 0, W, H); paintTree(wood.p, grown); ready = grown >= 1; }
    if (!calm) hold(time, pause); pen.setTransform(sharp, 0, 0, sharp, 0, 0); paintTies(pen, grown);
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(wood.c, 0, 0); pen.setTransform(sharp, 0, 0, sharp, 0, 0); if (ready && !calm) paintLights(pen, pause, now);
    paintFruit(pen, grown);
  }
  function resize() {
    W = hero.clientWidth; H = hero.clientHeight; sharp = quality < 1 ? 1 : Math.max(1.5, Math.min(devicePixelRatio || 1, 2)); S = setup(W); ground = H - S.land; if (!tree) { tree = grow(); land3d = build3d(); }
    canvas.style.height = H + "px"; [canvas, sky.c, wood.c].forEach(function (c) { c.width = Math.round(W * sharp); c.height = Math.round(H * sharp); }); aim(); bury(); paintSky(); join(born && !calm ? (last - born) / 1000 : 0); ready = false; draw(performance.now());
  }
  // About 30 pictures a second, and only while it's on screen, to save battery
  function frame(now) { if (!onScreen) { running = false; return; } if (now - last > 30) { if (ready) watch(now - last); draw(now); } requestAnimationFrame(frame); }
  // On a slow phone or computer: first draw it less sharp, and if that isn't enough, switch to flat map lines
  function watch(gap) { if (gap > 1500 || !land3d) return; slow = gap > 75 ? slow + 1 : Math.max(0, slow - 1); if (slow < 14) return; slow = 0; if (quality == 1) quality = .5; else land3d = null; resize(); }
  function start() { if (!running && !calm) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  hero.addEventListener("pointerdown", function (event) { if (!ready || calm) return; var s = spotAt(event); waves[1] = [s.x, s.z, (performance.now() - born) / 1000]; tree.joins.filter(function (t, i) { return i % 2 == 0; }).forEach(light); });
  hero.addEventListener("pointermove", function (event) { if (event.pointerType == "touch") return; var s = spotAt(event); mouse.want = s.ground ? 1 : 0; if (s.ground) { mouse.x = s.x; mouse.z = s.z; } });
  hero.addEventListener("pointerleave", function () { mouse.want = 0; });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero); else { resize(); addEventListener("resize", resize); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; if (onScreen) start(); }).observe(canvas); else start();
})();
