import { createSections } from "./sections.js";
import { SHADERS } from "./shaders.js";

// Starts the scene on a page that already holds the homepage's markup. `assets` is the
// address of the pictures, with a slash at the end.
export function startScene(assets) {
const SITE = createSections();
const ASPECT = 1672 / 941, SIM = 1.2 * ASPECT / 1.4, PLAZA = [.522, .468], MOON = [.897, .065];
const toSim = ([x, y]) => [(x + .1) / 1.2, (y + .35) / 1.4];
const canvas = document.getElementById("world"), { places } = SITE, RESEARCH = 0, PROJECTS = 2;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function viewSize(zoom) {
  const screen = SITE.size[0] / SITE.size[1];
  let h = 1.29, w = h * screen / ASPECT;
  if (w > 1.13) { w = 1.13; h = w * ASPECT / screen; }
  return [w / zoom, h / zoom];
}
// Without WebGL2 the page still shows the painted scene, and the islands still work.
function fallback() {
  document.body.classList.add("landed", "flat"); SITE.painted = assets; SITE.arrived(); SITE.cut = SITE.keep = SITE.moved = () => {};
  canvas.parentNode.style.backgroundImage = `url(${assets}front.webp),url(${assets}back.webp)`;
  canvas.style.opacity = 0;
  for (const { el } of [...SITE.stars, ...SITE.lanterns]) el.style.opacity = 0;
  const size = () => { const s = SITE.size[0] / SITE.size[1]; return s > ASPECT ? [1, ASPECT / s] : [s / ASPECT, 1]; };
  const lay = () => { if (document.body.classList.contains("flat")) places.forEach((place) => SITE.put(place.el, ...place.label, [.5, .5], size())); };
  SITE.toWorld = ([x, y]) => { const v = size(); return [.5 + (x - .5) * v[0], .5 + (y - .5) * v[1]]; };
  lay(); addEventListener("resize", lay); SITE.settle();
}

const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "high-performance" });
let life = null, losses = 0;
function run() {
  const mine = life = new AbortController();
  if (!gl?.getExtension("EXT_color_buffer_float")) return fallback();
  start(mine.signal).catch((err) => { if (mine.signal.aborted) return; console.error(err); fallback(); });
}
run();
// A graphics card can drop everything it holds, after sleep for one. The painted scene
// stands in until it is back, then all is built again.
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault(); losses++; life.abort();
  document.body.classList.remove("live"); fallback();
});
canvas.addEventListener("webglcontextrestored", () => { if (losses < 4) run(); });

async function start(signal) {
  const load = async (url, premultiplyAlpha) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return createImageBitmap(await res.blob(), { premultiplyAlpha, colorSpaceConversion: "none" });
  };
  const images = await Promise.all(["back.webp", "front.webp", "maps.png"].map((f) => load(assets + f, "none")));

  // GL helpers
  function program(vert, frag) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "b"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i);
      u[info.name.replace("[0]", "")] = [gl.getUniformLocation(p, info.name), info.type];
    }
    return { p, u };
  }
  const P = {};
  for (const k of ["splat", "advect", "curl", "divergence", "pressure", "project", "wake", "sparks", "cloudy", "soft", "scene", "bright", "down", "up", "grade"]) P[k] = program(SHADERS.vert, SHADERS[k]);
  P.points = program(SHADERS.pointVert, SHADERS.pointFrag);
  P.lanterns = program(SHADERS.lanternVert, SHADERS.lanternFrag);

  function texture(w, h, internal, format, type, data, { filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE, mips = false } = {}) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (data instanceof ImageBitmap) gl.texImage2D(gl.TEXTURE_2D, 0, internal, format, type, data);
    else gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function target(w, h, opts = {}, internal = gl.RGBA16F, type = gl.HALF_FLOAT, data = null) {
    const make = () => {
      const tex = texture(w, h, internal, { [gl.R16F]: gl.RED, [gl.RG16F]: gl.RG }[internal] ?? gl.RGBA, type, data, opts), fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb };
    };
    const t = { w, h, mips: opts.mips, a: make(), b: make() };
    t.swap = () => { [t.a, t.b] = [t.b, t.a]; };
    return t;
  }
  let [back, front, maps] = images.map((img) => texture(0, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img, { mips: true }));

  // Tiling value noise, smoothed, for mist, ripples and the waking edge.
  const N = 256, bytes = new Uint8Array(N * N * 4);
  { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sum = new Float32Array(N * N);
    for (const [cells, amp] of [[8, .5], [16, .27], [32, .15], [64, .08]]) {
      const grid = Float32Array.from({ length: cells * cells }, rnd), ease = (t) => t * t * (3 - 2 * t);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const gx = x / N * cells, gy = y / N * cells, x0 = gx | 0, y0 = gy | 0, tx = ease(gx - x0), ty = ease(gy - y0);
        const at = (i, j) => grid[(j % cells) * cells + (i % cells)];
        sum[y * N + x] += amp * ((at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty);
      }
    }
    sum.forEach((v, i) => { bytes[i * 4] = Math.max(0, Math.min(255, ((v - .5) * 1.5 + .5) * 255)); });
  }
  const noise = texture(N, N, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bytes, { wrap: gl.REPEAT, mips: true });

  const small = innerWidth < 700 && matchMedia("(pointer: coarse)").matches;
  const vel = target(224, 147, {}, gl.RG16F), prs = target(224, 147, {}, gl.R16F), div = target(224, 147, {}, gl.R16F);
  const dye = small ? target(768, 504, { mips: true }, gl.R16F) : target(1024, 672, { mips: true }, gl.R16F);
  const awake = target(448, 294, { mips: true }, gl.R16F), cloudy = target(1024, 1024, { mips: true, wrap: gl.REPEAT }, gl.R16F);
  const SW = 64, SH = small ? 24 : 48;
  const init = Float32Array.from({ length: SW * SH * 4 }, () => Math.random());
  const sparks = target(SW, SH, { filter: gl.NEAREST }, gl.RGBA32F, gl.FLOAT, init);

  const quad = gl.createVertexArray(), none = gl.createVertexArray(), fleet = gl.createVertexArray();
  const FLEET = small ? 20 : 44, lanterns = new Float32Array((FLEET + 12) * 6), lanternBuffer = gl.createBuffer();
  gl.bindVertexArray(fleet);
  gl.bindBuffer(gl.ARRAY_BUFFER, lanternBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, lanterns.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function use(prog, values) {
    gl.useProgram(prog.p);
    let unit = 0;
    for (const [name, v] of Object.entries(values)) {
      if (!prog.u[name]) continue;
      const [loc, type] = prog.u[name];
      if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(loc, unit++); }
      else if (type === gl.FLOAT) gl.uniform1f(loc, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2f(loc, ...v);
      else gl.uniform4fv(loc, v);
    }
  }
  function pass(prog, dst, values) {
    use(prog, values);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.b.fb);
    gl.viewport(0, 0, dst.w, dst.h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dst.swap();
  }
  function mip(t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.a.tex); gl.generateMipmap(gl.TEXTURE_2D); }

  gl.bindVertexArray(quad); pass(P.cloudy, cloudy, { noise }); mip(cloudy);

  // State
  const head = [...MOON], last = [...MOON], cam = { c: [.5, .1], z: 1.5, tilt: [0, 0] };
  const isles = [0, 0, 0, 0], focus = [.5, .5, 0, 1], ships = [], rings = Array.from({ length: 4 }, () => ({ at: [0, 0], born: -99, strength: 0 }));
  let ringNext = 0;
  const ring = (at, strength) => { rings[ringNext++ % 4] = { at: [...at], born: clock, strength }; };
  let time = 0, clock = 0, power = 0, aurora = 0, together = 0, release = 0, landed = false, held = false, framed = [.5, .5], pointer = null, pointerAt = -99, view = viewSize(1);
  let placed = null, glide = null, nextPicture = 0, woken = false; // the place the camera is at or on its way to, and that way
  const density = () => Math.min(2, Math.max(small ? 1 : 1.5, devicePixelRatio || 1));
  let there = SITE.aside ? 0 : 1; // the white card: 0 out of the way, 1 in place
  let blank = true; // the canvas was cleared and has to be drawn
  let quality = 1; // share of the window's own sharpness the picture is drawn at
  const LAND = 2.3, direct = SITE.chosen >= 0 || document.body.classList.contains("landed"); // arriving at a section, or back after a reset

  // The picture is drawn in high range, then bloom is gathered at falling sizes. The
  // canvas keeps the window's sharpness; only the buffers behind it change with speed.
  let hdr = null, soft = null, levels = [];
  const drop = ({ fb, tex }) => { gl.deleteFramebuffer(fb); tex.forEach((t) => gl.deleteTexture(t)); };
  function surface(w, h, internal, format, type, count = 1) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const tex = Array.from({ length: count }, () => texture(w, h, internal, format, type, null)), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
    gl.drawBuffers(tex.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { w, h, tex, fb };
  }
  function buffers() {
    if (hdr) [hdr, soft, ...levels].forEach(drop);
    const w = canvas.width * quality, h = canvas.height * quality, bright = [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT];
    hdr = surface(w, h, ...bright);
    soft = surface(w * .4, h * .4, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, 2);
    levels = [];
    for (let k = 4; levels.length < 5 && Math.min(w, h) / k > 6; k *= 2) levels.push(surface(w / k, h / k, ...bright));
  }
  function resize() {
    const [w, h] = SITE.size.map((length) => Math.max(1, Math.round(length * density())));
    if (hdr && canvas.width === w && canvas.height === h) return; // a phone's address bar came or went
    canvas.width = w; canvas.height = h; blank = true;
    buffers();
  }
  addEventListener("resize", resize, { signal }); resize();
  const toWorld = ([x, y]) => [cam.c[0] + (x - .5) * view[0], cam.c[1] + (y - .5) * view[1]];
  const reader = (e) => e.pointerType === "touch" && SITE.flowing(); // a finger on a phone's text page is there to scroll
  const follow = (e) => {
    if (reader(e)) return;
    if (!SITE.onScene(e) && !e.target.closest?.("#labels")) { pointerAt = -99; return; }
    pointer = SITE.at(e); pointerAt = clock;
  };
  SITE.toWorld = toWorld;
  SITE.signal = () => ring([.746, .112], .5);
  addEventListener("pointermove", follow, { signal });
  addEventListener("pointerdown", (e) => {
    follow(e);
    if (landed && !reader(e) && SITE.onScene(e)) ring(toWorld(pointer), .8);
  }, { signal });
  document.addEventListener("pointerleave", () => { pointerAt = -99; }, { signal });

  function wander(t) { // idle path, looping past all four islands and the plaza
    return [.51 + .30 * Math.sin(t * .42) + .03 * Math.sin(t * 1.7), .47 + .23 * Math.sin(t * .84 + .35) + .025 * Math.cos(t * 2.1)];
  }
  function moveLight(dt) {
    let rate = 7, goal;
    power = Math.min(1, clock / .8);
    if (clock < LAND) {
      const t = Math.min(1, Math.max(0, (clock - .5) / (LAND - .5))), e = t * t * (3 - 2 * t);
      head[0] = MOON[0] + (PLAZA[0] - MOON[0]) * e;
      head[1] = MOON[1] + (PLAZA[1] - MOON[1]) * e - .10 * Math.sin(Math.PI * e) + .05 * Math.sin(e * 9) * (1 - e);
      return;
    }
    const { chosen, beckon } = SITE;
    if (beckon >= 0 && chosen < 0) {
      const [x, y] = places[beckon].heart, t = clock * 2.2;
      goal = [x + .025 * Math.cos(t), y + .03 * Math.sin(t)]; rate = 3.4;
    } else if (chosen >= 0 && clock - pointerAt > 1.2) {
      const [x, y] = places[chosen].heart, t = clock * 1.1;
      goal = [x + .055 * Math.cos(t), y + .06 * Math.sin(t)]; rate = 2.6;
    } else if (pointer && clock - pointerAt < 4) { goal = toWorld(pointer); rate = 11; }
    else { goal = wander(clock - LAND); rate = 1.5; }
    const k = 1 - Math.exp(-dt * rate);
    head[0] += (goal[0] - head[0]) * k; head[1] += (goal[1] - head[1]) * k;
  }
  function splat(dst, from, to, amount, radius) { pass(P.splat, dst, { src: dst.a.tex, from: toSim(from), to: toSim(to), amount, radius: radius / 1.4 }); }

  function simulate(dt) {
    clock += dt; time += dt;
    last[0] = head[0]; last[1] = head[1];
    moveLight(dt);
    const dx = (head[0] - last[0]) * ASPECT / 1.4 / dt, dy = (head[1] - last[1]) / 1.4 / dt, speed = Math.hypot(dx, dy);
    const push = Math.min(1, 1.2 / (speed + .001)) * .075, sway = Math.sin(clock * 8) * .55;
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    const px = [1 / vel.w, 1 / vel.h];
    splat(vel, last, head, [(dx - dy * sway) * push, (dy + dx * sway) * push, 0, 0], .035);
    splat(dye, last, head, [power * dt * (3 + Math.min(speed, 1.6) * 20), 0, 0, 0], .0085 + Math.min(speed, 1.5) * .003);
    if (!landed && clock >= LAND) {
      landed = true;
      ring(PLAZA, 1.2);
      document.body.classList.add("landed"); SITE.arrived();
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const p = [PLAZA[0] + c * .03 / ASPECT, PLAZA[1] + s * .02];
        splat(vel, p, p, [c * 1.1, s * .8, 0, 0], .022);
        splat(dye, p, p, [.9, 0, 0, 0], .012);
      }
    }
    pass(P.curl, vel, { vel: vel.a.tex, px, dt });
    pass(P.divergence, div, { vel: vel.a.tex, px });
    for (let i = 0; i < 10; i++) pass(P.pressure, prs, { prs: prs.a.tex, div: div.a.tex, px });
    pass(P.project, vel, { vel: vel.a.tex, prs: prs.a.tex, px });
    pass(P.advect, vel, { vel: vel.a.tex, src: vel.a.tex, dt, fade: Math.exp(-dt * .75) });
    pass(P.advect, dye, { vel: vel.a.tex, src: dye.a.tex, dt, fade: Math.exp(-dt * .8) });
    mip(dye);
    const wave = landed ? (clock - LAND) * .3 / 1.4 : 0;
    pass(P.wake, awake, { src: awake.a.tex, dye: dye.a.tex, head: toSim(head), waveAt: toSim(PLAZA), dt, wave, power, floorLevel: landed && (woken || clock > LAND + 3) ? .17 + .75 * together : 0,
      homes: isles.flatMap((level, i) => [...toSim(places[i].heart), landed ? level * .92 : 0, 0]) });
    mip(awake);
    pass(P.sparks, sparks, { src: sparks.a.tex, vel: vel.a.tex, dye: dye.a.tex, head: toSim(head), dt, time, power });

    // Each place gathers light while it is near. The one being read stays awake, and all
    // of them do in the whole view and beside the about text; together they raise the aurora.
    isles.forEach((_, i) => {
      const [x, y] = places[i].heart;
      const d = Math.hypot((head[0] - x) * ASPECT, head[1] - y), swept = landed && clock < LAND + 5.5 && (clock - LAND) * .3 > Math.hypot((PLAZA[0] - x) * ASPECT, PLAZA[1] - y);
      const near = swept || (landed && SITE.narrow()) || SITE.chosen === i || (landed && places[SITE.chosen]?.id === "about") || (clock > LAND + 2 && SITE.chosen < 0) || (landed && SITE.beckon === i) || (landed && d < .24);
      isles[i] += near ? (1 - isles[i]) * (1 - Math.exp(-dt * .9)) : -isles[i] * (1 - Math.exp(-dt * .11));
    });
    together = Math.min(1, isles.reduce((a, b) => a * Math.min(1, b * 1.7), 1));
    aurora += ((landed ? .75 + .36 * together : .16) - aurora) * (1 - Math.exp(-dt * .55));

    // Paper lanterns drift away. While the projects are open, each one has its own,
    // held over the workshop with its name; closing lets them go.
    const showing = SITE.chosen === PROJECTS && landed;
    if (showing !== held) {
      held = showing;
      if (held) SITE.lanterns.forEach((lantern, i) => {
        if (lantern.ship) ships.splice(ships.indexOf(lantern.ship), 1);
        const [x, y] = SITE.narrow() ? lantern.at : [.23 + i * .02, .68]; // on a phone it is already in its place
        ships.push(lantern.ship = { x, y, size: 1.45, age: -i * .22, way: i * 1.9, drift: (i - 1.5) * .003, lantern, bright: 1, fade: 1 });
      });
    }
    release -= dt;
    if (isles[2] > .35 && !held && release <= 0 && ships.length < FLEET) {
      const size = .45 + Math.random() ** 2 * 1.05;
      ships.push({ x: .20 + Math.random() * .13, y: .66 + Math.random() * .04, size, age: 0, way: Math.random() * 6.3, drift: (Math.random() - .25) * .010, bright: 1, fade: 1 });
      release = .16 + Math.random() * .34;
    }
    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.age += dt;
      if (s.lantern && held) {
        if (s.age < 0) continue;
        const [x, y] = s.lantern.at, pull = 1 - Math.exp(-dt * 1.5);
        s.x += (x + Math.sin(clock * .45 + s.way) * .004 - s.x) * pull;
        s.y += (y + Math.sin(clock * .7 + s.way * 2) * .008 - s.y) * pull;
        const chosen = s.lantern === (SITE.pointed || SITE.lit.lanterns), quick = 1 - Math.exp(-dt * 5);
        s.bright += ((chosen ? 1.1 : .42) - s.bright) * quick;
        s.size += ((chosen ? 1.75 : 1.35) - s.size) * quick;
        s.lantern.now = [s.x, s.y];
        continue;
      }
      s.bright += (1 - s.bright) * (1 - Math.exp(-dt * 2));
      s.fade += ((held ? 0 : 1) - s.fade) * (1 - Math.exp(-dt * 2)); // loose ones make way for the projects
      s.y -= dt * (.018 + .030 * s.size) * Math.min(1, .25 + s.age * .35);
      s.x += dt * (s.drift * Math.min(1, s.age * .2) + Math.sin(clock * .5 + s.way) * .004);
      if (s.y < -.42) { ships.splice(i, 1); if (s.lantern) s.lantern.ship = null; }
    }
    // The chosen place stays sharp; the islands around it soften and dim
    const spot = places[SITE.chosen];
    if (spot) for (const i of [0, 1]) focus[i] += (spot.heart[i] - focus[i]) * (focus[2] < .02 ? 1 : 1 - Math.exp(-dt * 2.4));
    if (spot) focus[3] += ((spot.id === "about" ? 2.6 : 1) - focus[3]) * (1 - Math.exp(-dt * 2.4));
    focus[2] += ((spot ? 1 : 0) - focus[2]) * (1 - Math.exp(-dt * 2));
    for (const star of SITE.stars) {
      const shine = SITE.chosen === RESEARCH ? isles[0] * (star === (SITE.pointed || SITE.lit.stars) ? 1.1 : .3) : 0;
      star.glow += (shine - star.glow) * (1 - Math.exp(-dt * 3));
    }

    // Camera: leans towards the light and follows it on narrow screens. For a chosen
    // place it closes in, centred in the space beside the text, easing back on long trips.
    // On a phone it only travels between the whole view and an island, setting off and
    // arriving gently.
    const place = places[SITE.chosen] ?? null, k = 1 - Math.exp(-dt * (clock < LAND + 1 && !place ? 1.25 : 2.1)); // slower in the opening
    if (SITE.narrow() && place !== placed) glide = { c: [...cam.c], z: cam.z, t: 0 };
    if (SITE.pan !== null || !SITE.narrow()) glide = null;
    placed = place;
    const lean = [0, 1].map((i) => (head[i] - .5) * [.014, .012][i]);
    if (glide) {
      glide.t = Math.min(1, glide.t + dt / 1.5);
      const e = glide.t ** 3 * (glide.t * (glide.t * 6 - 15) + 10), z = closeness(place, 0), end = framed = centre(place, viewSize(z));
      cam.z = glide.z * (z / glide.z) ** e; view = viewSize(cam.z);
      for (const i of [0, 1]) cam.c[i] = glide.c[i] + (end[i] - glide.c[i]) * e;
      if (glide.t === 1) glide = null;
    } else {
      cam.z += (closeness(place, Math.hypot(cam.c[0] - framed[0], cam.c[1] - framed[1])) - cam.z) * k;
      view = viewSize(cam.z); framed = aim(place, view);
      const want = centre(place, view);
      for (const i of [0, 1]) cam.c[i] += (want[i] - cam.c[i]) * (i === 0 && !place && SITE.pan !== null ? 1 - Math.exp(-dt * 14) : k);
    }
    for (const i of [0, 1]) cam.tilt[i] += (lean[i] - cam.tilt[i]) * k;
  }
  function closeness(place, far) {
    const beside = place && !SITE.narrow(), free = SITE.room(place);
    if (!place && SITE.narrow()) return Math.max(.66, Math.min(1, viewSize(1)[0] / .62)); // all the islands, under a tall sky
    if (!beside && (!place || place.id === "about")) return 1; // above the text the plaza keeps the other islands in view
    const [w, h] = viewSize(1), [across, down] = beside ? place.id === "about" ? [.56, .88] : [.46, .62] : [.40, .5];
    const zoom = Math.max(beside ? .5 : 1, Math.min(1.85, (free.x1 - free.x0) * w / across, (free.y1 - free.y0) * h / down));
    return 1 + (zoom - 1) * (1 - Math.min(.6, far * 1.2));
  }
  // The picture must fill what shows; under the text the camera may look past its edge.
  function limits(place, view) {
    const free = SITE.room(place), span = [[-.065, 1.065 + (1 - free.x1) * view[0]], [SITE.narrow() ? -2 : -.32, 1.01 + (1 - free.y1 + (place ? 0 : SITE.foot)) * view[1]]];
    return view.map((v, i) => [span[i][0] + v / 2, span[i][1] - v / 2]);
  }
  function aim(place, view) {
    const free = SITE.room(place), look = place && (SITE.narrow() ? place.look : place.plate);
    if (place) return [look[0] - ((free.x0 + free.x1) / 2 - .5) * view[0], look[1] - ((free.y0 + free.y1) / 2 - .5) * view[1]];
    if (SITE.pan !== null) return [SITE.pan, 1];
    if (clock < LAND + 1 && SITE.size[0] < SITE.size[1]) return [PLAZA[0], 1];
    return [.5 + Math.max(-1, Math.min(1, (head[0] - .5) / .34)) * Math.max(0, Math.min(landed && SITE.narrow() ? .06 : 1, limits(place, view)[0][1] - .5)), 1];
  }
  function centre(place, view) {
    const want = aim(place, view);
    return limits(place, view).map(([lo, hi], i) => lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want[i])));
  }

  function waken() { // no opening: everything is awake at once
    isles.fill(1); together = 1; aurora = 1.1; woken = true; clock = Math.max(clock, LAND - .01);
    gl.clearColor(.92, 0, 0, 1);
    for (const { fb } of [awake.a, awake.b]) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.clearColor(0, 0, 0, 0);
  }

  // A phone's pictures: an island as it looks once the scene has come to it.
  function pose(i) {
    const place = places[i], [x, y] = place.heart, t = clock * 1.1;
    head[0] = x + .055 * Math.cos(t); head[1] = y + .06 * Math.sin(t);
    cam.z = closeness(place, 0); view = viewSize(cam.z); cam.c = centre(place, view);
    cam.tilt = [(head[0] - .5) * .014, (head[1] - .5) * .012];
    focus.splice(0, 4, x, y, 1, place.id === "about" ? 2.6 : 1);
    for (const star of SITE.stars) star.glow = i === RESEARCH ? (star === SITE.lit.stars ? 1.1 : .3) : 0;
  }
  function copy(i) {
    const place = places[i], sheet = place.picture, w = canvas.width, h = Math.min(canvas.height, Math.round(canvas.height * place.open / SITE.size[1]));
    if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
    sheet.getContext("2d", { alpha: false }).drawImage(canvas, 0, 0, w, h, 0, 0, w, h);
    place.ready = true;
  }
  function picture(i) {
    const kept = { c: cam.c, z: cam.z, tilt: cam.tilt }, was = [view, SITE.shown, [...head], [...focus], SITE.stars.map((star) => star.glow)];
    SITE.shown = Math.min(1, places[i].open / SITE.size[1]);
    pose(i); draw(true); copy(i);
    Object.assign(cam, kept); [view, SITE.shown] = was;
    head.splice(0, 2, ...was[2]); focus.splice(0, 4, ...was[3]); SITE.stars.forEach((star, j) => { star.glow = was[4][j]; });
  }
  SITE.keep = (i) => { draw(); copy(i); };
  SITE.cut = () => { if (clock < LAND + 3) waken(); pose(SITE.chosen); placed = places[SITE.chosen]; framed = cam.c; glide = null; last[0] = head[0]; last[1] = head[1]; draw(); };
  SITE.moved = (down) => { cam.c[1] += down / SITE.size[1] * view[1]; }; // the canvas moved, what it shows did not
  function onto(dst) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.fb : null);
    gl.viewport(0, 0, dst ? dst.w : canvas.width, dst ? dst.h : canvas.height);
  }
  function post(prog, dst, src, more) {
    use(prog, { src: src.tex[0], px: [1 / src.w, 1 / src.h], ...more });
    onto(dst);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // The card comes and goes by the window's clock, not the scene's, to stay with the text.
  // It waits a moment for the camera to set off.
  function bring(dt) { there = SITE.aside || !SITE.card ? Math.max(-.3, there - dt / .5) : Math.min(1, there + dt / .9); }
  const bathed = texture(1, 1, gl.R8, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([235])); // light everywhere, as in `awake` when all the islands are lit
  function draw(lit = false) { // lit: as if everything had long been awake
    blank = false;
    const camera = { centre: cam.c, view, time };
    const scene = { ...camera, back, front, maps, noise, cloudy: cloudy.a.tex, dye: dye.a.tex, awake: lit ? bathed : awake.a.tex, tilt: cam.tilt, head, focus,
      ...(lit ? { power: 1, aurora: 1.11, isles: [1, 1, 1, 1] } : { power, aurora, isles }),
      marks: [0, 1, 2, 3].flatMap((i) => { const star = SITE.stars[i]; return star ? [...star.at, star.glow, 0] : [0, 0, 0, 0]; }),
      texel: [view[0] / hdr.w, view[1] / hdr.h], veil: still || lit ? 0 : Math.max(0, 1 - clock / 2.6),
      rings: rings.flatMap((r) => { const age = clock - r.born; return [r.at[0], r.at[1], age * .34, r.strength * Math.exp(-age * 1.15)]; }) };
    // Nothing is painted behind the card, or where a phone's text covers the scene
    const { card } = SITE, [w, h] = SITE.size, areas = [[0, 0, 1, SITE.shown]];
    if (card && there === 1) {
      const x0 = (card.left + 24) / w, x1 = (card.right - 24) / w, y0 = (card.top + 24) / h, y1 = (card.bottom - 24) / h;
      areas.splice(0, 1, [0, 0, x0, 1], [x1, 0, 1, 1], [x0, 0, x1, y0], [x0, y1, x1, 1]);
    }
    const paint = (dst) => {
      onto(dst); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
      for (const [x0, y0, x1, y1] of areas) {
        const [l, r, low, high] = [x0 * dst.w, x1 * dst.w, (1 - y1) * dst.h, (1 - y0) * dst.h].map(Math.round);
        gl.scissor(l, low, Math.max(0, r - l), Math.max(0, high - low));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disable(gl.SCISSOR_TEST);
    };
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    use(P.soft, scene); paint(soft);
    use(P.scene, { ...scene, softLight: soft.tex[0], softAir: soft.tex[1] }); paint(hdr);
    gl.enable(gl.BLEND);
    if (ships.length) {
      ships.sort((a, b) => a.size - b.size).forEach((s, i) => lanterns.set([s.x + cam.tilt[0] * 1.3, s.y + cam.tilt[1] * 1.3, s.size, Math.max(0, Math.min(1, s.age * .8)) * Math.min(1, (s.y + .42) * 6) * s.fade, s.bright, s.way / 6.3 % 1], i * 6));
      gl.bindVertexArray(fleet); gl.bindBuffer(gl.ARRAY_BUFFER, lanternBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lanterns);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use(P.lanterns, { ...camera, size: hdr.h / view[1] * .085 });
      gl.drawArrays(gl.POINTS, 0, ships.length);
    }
    gl.bindVertexArray(none); gl.blendFunc(gl.ONE, gl.ONE);
    use(P.points, { ...camera, src: sparks.a.tex, awake: scene.awake, size: hdr.h / 420 });
    gl.drawArrays(gl.POINTS, 0, SW * SH);
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    post(P.bright, levels[0], hdr);
    for (let i = 1; i < levels.length; i++) post(P.down, levels[i], levels[i - 1]);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = levels.length - 1; i > 0; i--) post(P.up, levels[i - 1], levels[i]);
    gl.disable(gl.BLEND);
    const open = card ? Math.max(0, there) : 0;
    if (SITE.shown < 1) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.floor((1 - SITE.shown) * canvas.height), canvas.width, canvas.height); }
    post(P.grade, null, hdr, { bloom: levels[0].tex[0], time, size: SITE.size, open: open * open * (3 - 2 * open), card: card ? [card.left, card.top, card.right, card.bottom] : [0, 0, 0, 0] });
    gl.disable(gl.SCISSOR_TEST);
    // Names ride on what they belong to: islands and lanterns lean with the light, stars against it
    const near = [cam.c[0] - cam.tilt[0], cam.c[1] - cam.tilt[1]];
    for (const { el, label } of places) SITE.put(el, ...label, near, view, SITE.narrow() ? el.inset : 0);
    for (const { el, ship } of SITE.lanterns) {
      el.style.opacity = held && ship ? Math.max(0, Math.min(1, ship.age - 1.2)) * Math.max(0, ship.bright * 2.5 - 1.5) : 0;
      if (held && ship) SITE.put(el, ship.x, ship.y + .052, near, view, el.inset);
    }
    const far = [cam.c[0] + cam.tilt[0] * .35, cam.c[1] + cam.tilt[1] * .35];
    for (const { el, at, glow } of SITE.stars) {
      el.style.opacity = Math.max(0, Math.min(1, glow * 1.7 - .7));
      if (glow > .3) SITE.put(el, at[0], at[1] + .034, far, view, el.inset);
    }
  }

  // Start with the light pictures, then swap in detailed ones as they arrive.
  // A large picture goes to the graphics card in strips, so no single frame has to wait for it.
  const pause = () => new Promise((done) => setTimeout(done, 12));
  const swap = async (name, set) => {
    const img = await load(assets + name, "none"), { width: w, height: h } = img, fresh = gl.createTexture(), strip = still ? h : 192;
    gl.bindTexture(gl.TEXTURE_2D, fresh);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (let y = 0; y < h; y += strip) {
      if (signal.aborted) return;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fresh);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, Math.min(strip, h - y), gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
      settleUntil = Math.max(settleUntil, performance.now() + 300); // busy with this, not slow
      await pause();
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fresh);
    gl.generateMipmap(gl.TEXTURE_2D);
    await pause();
    if (signal.aborted) return;
    gl.deleteTexture(set(fresh));
    for (const place of places) place.ready = false; // the pictures want the detail too
    img.close();
    settleUntil = Math.max(settleUntil, performance.now() + 300);
    if (still) draw();
  };
  const roomy = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && !small && !losses;
  Promise.all([
    swap(roomy ? "front-3x.webp" : "front-2x.webp", (t) => { const old = front; front = t; return old; }),
    swap("back-2x.webp", (t) => { const old = back; back = t; return old; }),
  ]).then(() => { window.nightLight.detailed = true; }).catch((err) => console.warn("Keeping the smaller pictures.", err));

  // Hold 60 frames a second: when frames keep arriving late, draw the picture a little
  // smaller; when there is time to spare, try larger again. If drawing smaller does not
  // help, size is not what is slow (a power-saving limit, say), so sharpness comes back.
  // A machine that has held the full size is not slow: a busy spell gets a few seconds to
  // pass before anything changes, and the full size returns as soon as it has.
  let before = 0, pace = 1 / 60, settleUntil = performance.now() + 1200, gaps = [], calm = 0, spell = 0, steady = false, patience = 8, raised = false, atFull = 0, tuning = true;
  function tune(now, gap) {
    if (!tuning || now < settleUntil || gap > .25) { gaps = []; return; }
    if (gaps.push(gap) < 40) return;
    const late = gaps.filter((g) => g > 1 / 48).length / 40, typical = gaps.sort((a, b) => a - b)[20], lowest = Math.max(.5, 1 / density());
    gaps = [];
    if (late > .2) {
      calm = 0;
      if (raised) { patience = Math.min(64, patience * 2); raised = steady = false; } // larger was too much; wait longer before asking again
      if (steady && ++spell < 3) return;
      if (quality === 1) atFull = typical;
      if (quality > lowest) quality = Math.max(lowest, quality * .84);
      else if (atFull && typical > atFull * .9) { quality = 1; tuning = false; }
      else return;
    } else {
      spell = 0;
      if (++calm >= 3) raised = false;
      if (calm >= 8 && quality === 1) steady = true;
      if (late > .05 || quality === 1 || calm < patience) return;
      quality = steady ? 1 : Math.min(1, quality / .84); calm = 0; raised = true;
    }
    settleUntil = now + 250;
    buffers();
  }
  // Press F for the frame rate and the size being drawn.
  let meter = null, counted = 0, since = 0;
  addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "f" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (meter) { meter.remove(); meter = null; return; }
    meter = document.createElement("div"); meter.className = "meter"; meter.textContent = "…";
    document.body.append(meter); counted = 0; since = performance.now();
  }, { signal });
  function count(now) {
    counted++;
    if (now - since < 500) return;
    if (meter) meter.textContent = `${Math.round(counted * 1000 / (now - since))} fps · ${hdr.w}×${hdr.h} · ${Math.round(quality * 100)}%${resting ? " · resting" : ""}`;
    counted = 0; since = now;
  }
  // Half the frames are enough once a phone's camera has arrived, or beside a wide text that
  // nobody has touched for two minutes; none at all are drawn when the text covers the scene.
  let resting = false, awakeUntil = 0, seen = -1, began = 0, touched = performance.now();
  for (const kind of ["pointermove", "pointerdown", "scroll", "keydown"]) addEventListener(kind, () => { touched = performance.now(); }, { passive: true, signal });
  function frame(now) {
    if (signal.aborted) return;
    if (!window.nightLight.paused) requestAnimationFrame(frame);
    began ||= now;
    if (clock < LAND && now - began > 6000) { // a very slow machine: the opening has lasted long enough
      waken(); head[0] = PLAZA[0]; head[1] = PLAZA[1];
      if (SITE.flowing() && !SITE.arriving()) SITE.cut();
    }
    if (SITE.chosen !== seen) { seen = SITE.chosen; awakeUntil = now + 5000; }
    const rest = seen >= 0 && (SITE.narrow() ? now > awakeUntil && clock - pointerAt > 3 : now - touched > 120000);
    if (rest !== resting) { resting = rest; gaps = []; settleUntil = now + 300; }
    if (SITE.flowing() && !SITE.arriving()) {
      // A phone draws a picture for every window ahead of time, one now and then, and
      // nothing at all while the page moves, unless a picture is missing.
      const soon = SITE.missing >= 0 ? SITE.missing : !SITE.scrolling && now > nextPicture && (window.nightLight.detailed || clock > LAND + 6) ? SITE.missingNext() : -1;
      if (soon >= 0) { picture(soon); SITE.missing = -1; nextPicture = now + 400; if (SITE.shown) draw(); }
      if (SITE.scrolling) { settleUntil = now + 300; before = now; return; }
    }
    if (!SITE.shown) { settleUntil = now + 300; return; }
    if (resting && now - before < 30 && !blank) return;
    const gap = (now - before) / 1000; before = now;
    if (gap < .25) pace += (Math.min(gap, 1 / 20) - pace) * .2; // even steps look smoother than exact ones
    simulate(Math.max(1 / 240, pace)); bring(gap);
    draw();
    if (!resting) tune(now, gap);
    count(now);
  }
  // For screenshots and tests: step the scene by an exact amount of time.
  window.nightLight = {
    paused: false,
    advance(seconds, path, skipDraw) {
      for (let t = 0; t < seconds; t += 1 / 30) {
        if (path) { pointer = path(t / seconds); pointerAt = clock; }
        simulate(1 / 30); bring(1 / 30);
      }
      if (!skipDraw) draw();
    },
  };
  if (direct) { // skip the opening flight and find everything awake, however slow the machine
    waken(); head[0] = PLAZA[0]; head[1] = PLAZA[1]; cam.c = [.5, .45]; cam.z = 1;
    if (SITE.flowing()) SITE.cut();
  }
  if (still) { // one calm, fully lit frame
    window.nightLight.paused = true;
    clock = LAND - .01; head[0] = PLAZA[0]; head[1] = PLAZA[1];
    const settle = () => {
      for (let i = 0; i < 90; i++) { simulate(1 / 30); bring(1 / 30); }
      if (SITE.flowing()) { pose(SITE.chosen); places.forEach((place, i) => { if (!place.ready) picture(i); }); }
      draw();
    };
    settle();
    addEventListener("resize", () => { if (SITE.flowing()) return settle(); simulate(1 / 30); draw(); }, { signal });
    SITE.changed = SITE.cut = settle;
  } else requestAnimationFrame((now) => { before = now; frame(now); });
  SITE.painted = null; for (const place of places) { place.picture.style.background = ""; if (!still) place.ready = false; }
  document.body.classList.remove("flat"); canvas.style.opacity = canvas.parentNode.style.backgroundImage = "";
  document.body.classList.add("live"); // the canvas now leaves the window for the card itself
}
}
