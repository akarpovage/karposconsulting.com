/* =====================================================================
   The topographic globe under the homepage headline.
   It fills the arc of sunset light with slowly turning map lines, the same
   ones as the Welcome page. A tap or click sends a wave of color across it.
   Used by index.html. The arc itself (size and glow) is .hero::after in
   graphite.css, section 4. If this file can't run, the plain arc still shows.
   ===================================================================== */
(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var canvas = document.createElement("canvas");
  canvas.className = "hero-globe"; canvas.setAttribute("aria-hidden", "true");
  var gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return;

  var vertexCode = "attribute vec2 corner;void main(){gl_Position=vec4(corner,0.,1.);}";
  var fragmentCode = [
    "#extension GL_OES_standard_derivatives : enable",
    "precision highp float;",
    "uniform vec2 size;      // canvas size in pixels",
    "uniform float radius;   // globe size in pixels",
    "uniform float time,wave; uniform vec2 waveFrom; uniform float detail;",
    // smooth random hills
    "vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return -1.+2.*fract(sin(p)*43758.5453);}",
    "float n3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);",
    " return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),",
    "  mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}",
    "float hills(vec3 p){return n3(p)+.42*n3(p*2.1+7.);}",
    // turns height into thin map lines
    "float line(float v,float w){float d=fwidth(v);return (1.-smoothstep(d*w*.5,d*(w*.5+1.),abs(fract(v-.5)-.5)))*(1.-smoothstep(.3,.8,d));}",
    "void main(){",
    " vec2 p=vec2(gl_FragCoord.x-size.x*.5,gl_FragCoord.y-size.y+radius)/radius;",   // the globe's top touches the canvas top
    " float r=length(p); float z=sqrt(max(1.-r*r,0.));",
    " vec3 spot=vec3(p,z); float a=time*.016; spot.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*spot.yz;",
    " float h=hills(spot*detail)*8.;",
    " float thin=line(h,.6),bold=line(h/5.,1.1),level=floor(h/5.+.5);",
    " vec3 sunset=mix(vec3(.91,.314,.29),vec3(1.,.64,.42),smoothstep(-.4,.4,p.x));",
    " float rim=pow(1.-z,5.);",
    " vec3 c=vec3(.118,.125,.142)+sunset*rim*.42;",
    " c+=vec3(.96,.94,.91)*(thin*.17+bold*.26);",
    " c=mix(c,sunset,bold*step(abs(level),.5)*.8);",
    " float away=length(gl_FragCoord.xy-waveFrom)/size.x,ring=exp(-pow((away-wave*.55)*11.,2.))*exp(-wave*1.3);",
    " c+=sunset*ring*(thin*1.3+bold*1.6+.12);",
    " float inside=1.-smoothstep(1.-1.5/radius,1.,r);",
    " gl_FragColor=vec4(min(c,1.)*inside,inside);}"   // color has to fade out with the edge, or iPhones paint it over the sky
  ].join("\n");

  function compile(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); }
  var program = gl.createProgram();
  compile(gl.VERTEX_SHADER, vertexCode); compile(gl.FRAGMENT_SHADER, fragmentCode); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  function setting(name) { return gl.getUniformLocation(program, name); }
  var at = { size: setting("size"), radius: setting("radius"), time: setting("time"), wave: setting("wave"), waveFrom: setting("waveFrom"), detail: setting("detail") };
  hero.appendChild(canvas);

  var calmMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var onScreen = true, running = false, sharpness = 1, waveStart = -99, lastDraw = 0;

  // Match the arc drawn by .hero::after, so changing the arc in the CSS changes the globe too
  function resize() {
    var arc = getComputedStyle(hero, "::after"), top = parseFloat(arc.top);
    sharpness = Math.min(devicePixelRatio || 1, hero.clientWidth < 700 ? 2.5 : 1.5);
    canvas.style.top = top + "px"; canvas.style.height = hero.clientHeight - top + "px";
    canvas.width = Math.round(hero.clientWidth * sharpness); canvas.height = Math.round((hero.clientHeight - top) * sharpness);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform1f(at.radius, parseFloat(arc.width) / 2 * sharpness);
    gl.uniform1f(at.detail, hero.clientWidth < 700 ? 7 : 9);
    draw(performance.now());
  }
  function draw(milliseconds) {
    var seconds = milliseconds / 1000;
    gl.uniform1f(at.time, calmMotion ? 0 : seconds); gl.uniform1f(at.wave, calmMotion ? 99 : seconds - waveStart);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // About 30 pictures a second, and only while the globe is on screen, to save battery
  function frame(milliseconds) {
    if (!onScreen || calmMotion) { running = false; return; }
    if (milliseconds - lastDraw > 30) { lastDraw = milliseconds; draw(milliseconds); }
    requestAnimationFrame(frame);
  }
  function start() { if (!running) { running = true; requestAnimationFrame(frame); } }

  hero.addEventListener("pointerdown", function (event) {
    var place = canvas.getBoundingClientRect();
    gl.uniform2f(at.waveFrom, (event.clientX - place.left) * sharpness, (place.bottom - event.clientY) * sharpness);
    waveStart = performance.now() / 1000;
  });
  new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; if (onScreen) start(); }).observe(canvas);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(hero); else { resize(); addEventListener("resize", resize); }
})();
