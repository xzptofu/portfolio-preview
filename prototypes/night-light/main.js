{
const PLACES = [
  { name: "Online learning", at: [.215, .345], look: [.26, .27], title: "Online Non-convex Learning in Dynamic Environments",
    text: "Algorithms that keep adapting while the environment changes, with dynamic and adaptive regret guarantees. NeurIPS 2024, with Lijun Zhang.",
    links: [["Paper and citation", "https://xzptofu.github.io/portfolio-preview/publications/"], ["PyNOL toolkit", "https://github.com/xzptofu/PyNOL/tree/xzp"]] },
  { name: "Quant", at: [.715, .36], look: [.74, .24], title: "Reading earnings calls",
    text: "Designing and training a decision-making head on a frozen ChronoGPT model to predict stock returns after earnings calls. In progress.",
    links: [["All projects", "https://xzptofu.github.io/portfolio-preview/projects/"]] },
  { name: "Fun projects", at: [.235, .765], look: [.25, .62], title: "Not My Fault",
    text: "An Overwatch replay reviewer where Judge Murphy watches a fight from up to five perspectives and returns a verdict with clickable evidence. Cal Hacks 13.0.",
    links: [["Code", "https://github.com/LuQilin6/OverJudge"], ["Overview", "https://devpost.com/software/not-my-fault"]] },
  { name: "Robotics", at: [.755, .785], look: [.79, .63], title: "Safe robotic manipulation",
    text: "At BAIR, I develop safe manipulation policies with reinforcement learning, using a custom MJX-Warp environment. In progress.",
    links: [["All projects", "https://xzptofu.github.io/portfolio-preview/projects/"]] },
];
const ASPECT = 1672 / 941, SIM = 1.2 * ASPECT / 1.4, PLAZA = [.522, .468], MOON = [.897, .065];
const HEARTS = [[.265, .2], [.73, .21], [.25, .61], [.785, .62]]; // observatory, signal, workshop, greenhouse
const toSim = ([x, y]) => [(x + .1) / 1.2, (y + .35) / 1.4];
const $ = (id) => document.getElementById(id);
const canvas = $("world"), note = $("note");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let chosen = -1, opener = null;

const buttons = PLACES.map((place, i) => {
  const el = document.createElement("button");
  el.type = "button"; el.textContent = place.name; el.setAttribute("aria-pressed", "false");
  el.addEventListener("click", () => choose(i));
  $("places").append(el);
  return el;
});
function choose(i) {
  if (chosen >= 0) buttons[chosen].setAttribute("aria-pressed", "false");
  chosen = i;
  document.body.classList.toggle("zoomed", i >= 0);
  note.hidden = i < 0;
  if (i < 0) { opener?.focus({ preventScroll: true }); return; }
  const place = PLACES[i];
  opener = buttons[i]; opener.setAttribute("aria-pressed", "true");
  $("note-title").textContent = place.title;
  $("note-text").textContent = place.text;
  $("note-links").replaceChildren(...place.links.map(([label, href]) => Object.assign(document.createElement("a"), { textContent: label, href })));
  $("close").focus({ preventScroll: true });
}
$("close").addEventListener("click", () => choose(-1));
addEventListener("keydown", (e) => { if (e.key === "Escape" && chosen >= 0) choose(-1); });

// Without WebGL2 the page still shows the painted scene and working links.
function placeButtons(centre, view) {
  const w = innerWidth, h = innerHeight;
  buttons.forEach((el, i) => {
    const [x, y] = PLACES[i].at;
    el.style.transform = `translate(${((x - centre[0]) / view[0] + .5) * w}px,${((y - centre[1]) / view[1] + .5) * h}px) translate(-50%,-50%)`;
  });
}
function viewSize(zoom) {
  const screen = innerWidth / innerHeight;
  let h = 1.29, w = h * screen / ASPECT;
  if (w > 1.13) { w = 1.13; h = w * ASPECT / screen; }
  return [w / zoom, h / zoom];
}
function fallback() {
  document.body.classList.add("landed");
  document.body.style.backgroundImage = "url(assets/front.webp),url(assets/back.webp)";
  canvas.remove();
  const lay = () => { const s = innerWidth / innerHeight; placeButtons([.5, .5], s > ASPECT ? [1, ASPECT / s] : [s / ASPECT, 1]); };
  lay(); addEventListener("resize", lay);
}

const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
const floats = gl && gl.getExtension("EXT_color_buffer_float");
if (!floats) fallback(); else start().catch((err) => { console.error(err); fallback(); });

async function start() {
  const load = async (url, premultiplyAlpha) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return createImageBitmap(await res.blob(), { premultiplyAlpha, colorSpaceConversion: "none" });
  };
  const images = await Promise.all(["back.webp", "front.webp", "maps.png"].map((f) => load(`assets/${f}`, "none")));

  // GL helpers
  function program(vert, frag) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i);
      u[info.name.replace("[0]", "")] = [gl.getUniformLocation(p, info.name), info.type];
    }
    return { p, u };
  }
  const P = {};
  for (const k of ["splat", "advect", "curl", "divergence", "pressure", "project", "wake", "sparks", "scene", "bright", "down", "up", "grade"]) P[k] = program(SHADERS.vert, SHADERS[k]);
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
      const tex = texture(w, h, internal, gl.RGBA, type, data, opts), fb = gl.createFramebuffer();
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
  const vel = target(224, 147), prs = target(224, 147), div = target(224, 147);
  const dye = small ? target(768, 504, { mips: true }) : target(1152, 756, { mips: true }), awake = target(448, 294, { mips: true });
  const SW = 64, SH = small ? 24 : 48;
  const init = Float32Array.from({ length: SW * SH * 4 }, () => Math.random());
  const sparks = target(SW, SH, { filter: gl.NEAREST }, gl.RGBA32F, gl.FLOAT, init);

  const quad = gl.createVertexArray(), none = gl.createVertexArray(), fleet = gl.createVertexArray();
  const FLEET = small ? 20 : 44, lanterns = new Float32Array(FLEET * 4), lanternBuffer = gl.createBuffer();
  gl.bindVertexArray(fleet);
  gl.bindBuffer(gl.ARRAY_BUFFER, lanternBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, lanterns.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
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

  // State
  const head = [...MOON], last = [...MOON], cam = { c: [.5, .1], z: 1.5, tilt: [0, 0] };
  const isles = [0, 0, 0, 0], ships = [], rings = Array.from({ length: 4 }, () => ({ at: [0, 0], born: -99, strength: 0 }));
  let ringNext = 0;
  const ring = (at, strength) => { rings[ringNext++ % 4] = { at: [...at], born: clock, strength }; };
  let time = 0, clock = 0, power = 0, aurora = 0, release = 0, landed = false, pointer = null, pointerAt = -99, view = viewSize(1);
  let ideal = Math.min(2, Math.max(small ? 1 : 1.5, devicePixelRatio || 1)), scale = ideal;
  const LAND = 2.3;

  // The picture is drawn in high range, then bloom is gathered at falling sizes.
  let hdr = null, levels = [];
  const drop = (t) => { for (const s of [t.a, t.b]) if (s) { gl.deleteTexture(s.tex); gl.deleteFramebuffer(s.fb); } };
  function surface(w, h) {
    const tex = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { w, h, a: { tex, fb } };
  }
  function resize() {
    canvas.width = Math.max(1, Math.round(innerWidth * scale));
    canvas.height = Math.max(1, Math.round(innerHeight * scale));
    if (hdr) [hdr, ...levels].forEach(drop);
    hdr = surface(canvas.width, canvas.height);
    levels = [];
    for (let w = canvas.width >> 1, h = canvas.height >> 1; levels.length < 6 && Math.min(w, h) > 6; w >>= 1, h >>= 1) levels.push(surface(w, h));
  }
  addEventListener("resize", resize); resize();
  const follow = (e) => { pointer = [e.clientX / innerWidth, e.clientY / innerHeight]; pointerAt = clock; };
  addEventListener("pointermove", follow);
  addEventListener("pointerdown", (e) => {
    follow(e);
    if (landed && e.target === canvas) ring([cam.c[0] + (pointer[0] - .5) * view[0], cam.c[1] + (pointer[1] - .5) * view[1]], .8);
  });
  document.addEventListener("pointerleave", () => { pointerAt = -99; });

  function wander(t) { // idle path, looping past all four islands and the plaza
    return [.51 + .30 * Math.sin(t * .42) + .03 * Math.sin(t * 1.7), .47 + .23 * Math.sin(t * .84 + .35) + .025 * Math.cos(t * 2.1)];
  }
  function moveLight(dt) {
    let goal, rate = 7;
    if (clock < LAND) {
      const t = Math.min(1, Math.max(0, (clock - .5) / (LAND - .5))), e = t * t * (3 - 2 * t);
      head[0] = MOON[0] + (PLAZA[0] - MOON[0]) * e;
      head[1] = MOON[1] + (PLAZA[1] - MOON[1]) * e - .10 * Math.sin(Math.PI * e) + .05 * Math.sin(e * 9) * (1 - e);
      power = Math.min(1, clock / .8);
      return;
    }
    if (chosen >= 0 && clock - pointerAt > 1.2) {
      const [x, y] = PLACES[chosen].look, t = clock * 1.1;
      goal = [x + .055 * Math.cos(t), y + .06 * Math.sin(t)]; rate = 2.6;
    } else if (pointer && clock - pointerAt < 4) {
      goal = [cam.c[0] + (pointer[0] - .5) * view[0], cam.c[1] + (pointer[1] - .5) * view[1]]; rate = 11;
    } else { goal = wander(clock - LAND); rate = 1.5; }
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
      document.body.classList.add("landed");
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        const p = [PLAZA[0] + c * .03 / ASPECT, PLAZA[1] + s * .02];
        splat(vel, p, p, [c * 1.1, s * .8, 0, 0], .022);
        splat(dye, p, p, [.9, 0, 0, 0], .012);
      }
    }
    pass(P.curl, vel, { vel: vel.a.tex, px, dt });
    pass(P.divergence, div, { vel: vel.a.tex, px });
    for (let i = 0; i < 14; i++) pass(P.pressure, prs, { prs: prs.a.tex, div: div.a.tex, px });
    pass(P.project, vel, { vel: vel.a.tex, prs: prs.a.tex, px });
    pass(P.advect, vel, { vel: vel.a.tex, src: vel.a.tex, dt, fade: Math.exp(-dt * .75) });
    pass(P.advect, dye, { vel: vel.a.tex, src: dye.a.tex, dt, fade: Math.exp(-dt * .8) });
    mip(dye);
    const wave = landed ? (clock - LAND) * .3 / 1.4 : 0;
    pass(P.wake, awake, { src: awake.a.tex, dye: dye.a.tex, head: toSim(head), waveAt: toSim(PLAZA), dt, wave, power, floorLevel: landed && clock > LAND + 3 ? .17 : 0 });
    mip(awake);
    pass(P.sparks, sparks, { src: sparks.a.tex, vel: vel.a.tex, dye: dye.a.tex, head: toSim(head), dt, time, power });

    // Each place gathers light while it is near; all four together raise the aurora
    HEARTS.forEach(([x, y], i) => {
      const d = Math.hypot((head[0] - x) * ASPECT, head[1] - y), swept = landed && clock < LAND + 5.5 && (clock - LAND) * .3 > Math.hypot((PLAZA[0] - x) * ASPECT, PLAZA[1] - y);
      const near = swept || chosen === i || (landed && d < .24);
      isles[i] += near ? (1 - isles[i]) * (1 - Math.exp(-dt * .9)) : -isles[i] * (1 - Math.exp(-dt * .11));
    });
    const together = Math.min(1, isles.reduce((a, b) => a * Math.min(1, b * 1.7), 1));
    aurora += (.16 + .95 * together - aurora) * (1 - Math.exp(-dt * .55));

    // Paper lanterns
    release -= dt;
    if (isles[2] > .35 && release <= 0 && ships.length < FLEET) {
      const size = .45 + Math.random() ** 2 * 1.05;
      ships.push({ x: .20 + Math.random() * .13, y: .66 + Math.random() * .04, size, age: 0, way: Math.random() * 6.3, drift: (Math.random() - .25) * .010 });
      release = .16 + Math.random() * .34;
    }
    for (let i = ships.length - 1; i >= 0; i--) {
      const s = ships[i];
      s.age += dt;
      s.y -= dt * (.018 + .030 * s.size) * Math.min(1, .25 + s.age * .35);
      s.x += dt * (s.drift * Math.min(1, s.age * .2) + Math.sin(clock * .5 + s.way) * .004);
      if (s.y < -.42) ships.splice(i, 1);
    }

    // Camera: leans towards the light, follows it on narrow screens, closes in on a chosen place
    const k = 1 - Math.exp(-dt * (clock < LAND + 1 ? 1.25 : 1.8)), zoom = chosen >= 0 ? 1.75 : 1;
    cam.z += (zoom - cam.z) * k;
    view = viewSize(cam.z);
    const span = [[-.065, 1.065], [-.32, 1.01]], room = view.map((v, i) => [span[i][0] + v / 2, span[i][1] - v / 2]);
    let want = [.5 + Math.max(-1, Math.min(1, (head[0] - .5) / .34)) * Math.max(0, room[0][1] - .5), 1];
    if (chosen >= 0) want = [...PLACES[chosen].look];
    else if (clock < LAND + 1 && innerWidth / innerHeight < 1) want[0] = PLAZA[0];
    for (const i of [0, 1]) {
      const [lo, hi] = room[i], w = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, want[i]));
      cam.c[i] += (w - cam.c[i]) * k;
      cam.tilt[i] += ((head[i] - .5) * [.014, .012][i] - cam.tilt[i]) * k;
    }
  }
  function onto(dst) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.a.fb : null);
    gl.viewport(0, 0, dst ? dst.w : canvas.width, dst ? dst.h : canvas.height);
  }
  function post(prog, dst, src, more) {
    use(prog, { src: src.a.tex, px: [1 / src.w, 1 / src.h], ...more });
    onto(dst);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw() {
    const camera = { centre: cam.c, view, time };
    onto(hdr);
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    use(P.scene, { ...camera, back, front, maps, noise, dye: dye.a.tex, awake: awake.a.tex, tilt: cam.tilt, head, power, aurora, isles,
      texel: [view[0] / hdr.w, view[1] / hdr.h], veil: still ? 0 : Math.max(0, 1 - clock / 2.6),
      rings: rings.flatMap((r) => { const age = clock - r.born; return [r.at[0], r.at[1], age * .34, r.strength * Math.exp(-age * 1.15)]; }) });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    if (ships.length) {
      ships.sort((a, b) => a.size - b.size).forEach((s, i) => lanterns.set([s.x - cam.tilt[0] * s.size * 1.6, s.y - cam.tilt[1] * s.size * 1.6, s.size, Math.min(1, s.age * .8) * Math.min(1, (s.y + .42) * 6)], i * 4));
      gl.bindVertexArray(fleet); gl.bindBuffer(gl.ARRAY_BUFFER, lanternBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lanterns);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use(P.lanterns, { ...camera, size: canvas.height / view[1] * .085 });
      gl.drawArrays(gl.POINTS, 0, ships.length);
    }
    gl.bindVertexArray(none); gl.blendFunc(gl.ONE, gl.ONE);
    use(P.points, { ...camera, src: sparks.a.tex, awake: awake.a.tex, size: canvas.height / 420 });
    gl.drawArrays(gl.POINTS, 0, SW * SH);
    gl.bindVertexArray(quad); gl.disable(gl.BLEND);
    post(P.bright, levels[0], hdr);
    for (let i = 1; i < levels.length; i++) post(P.down, levels[i], levels[i - 1]);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = levels.length - 1; i > 0; i--) post(P.up, levels[i - 1], levels[i]);
    gl.disable(gl.BLEND);
    post(P.grade, null, hdr, { bloom: levels[0].a.tex, time });
    placeButtons([cam.c[0] + cam.tilt[0], cam.c[1] + cam.tilt[1]], view);
  }

  // Start with the light pictures, then swap in detailed ones as they arrive.
  const swap = (name, set) => load(`assets/${name}`, "none").then((img) => {
    const fresh = texture(0, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img, { mips: true });
    gl.deleteTexture(set(fresh));
    img.close();
    settleUntil = performance.now() + 1500;
    if (still) draw();
  });
  const roomy = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 8192 && !small;
  Promise.all([
    swap(roomy ? "front-3x.webp" : "front-2x.webp", (t) => { const old = front; front = t; return old; }),
    swap("back-2x.webp", (t) => { const old = back; back = t; return old; }),
  ]).then(() => { window.nightLight.detailed = true; }).catch((err) => console.warn("Keeping the smaller pictures.", err));

  // Give up sharpness only when frames stay slow, and take it back when they recover.
  // The median ignores single hitches such as a picture being swapped in.
  let before = 0, settleUntil = performance.now() + 4000, gaps = [], calm = 0, retries = 2;
  const lowest = Math.max(1, ideal * .7);
  function tune(now, gap) {
    if (now < settleUntil || gap > .25) { gaps = []; return; }
    if (gaps.push(gap) < 90) return;
    const median = gaps.sort((a, b) => a - b)[45];
    gaps = [];
    if (median > 1 / 36 && scale > lowest) { scale = Math.max(lowest, scale * .85); calm = 0; }
    else if (median < 1 / 50 && scale < ideal && ++calm > 3 && retries > 0) { scale = ideal; calm = 0; retries--; }
    else return;
    settleUntil = now + 500;
    resize();
  }
  function frame(now) {
    const gap = (now - before) / 1000; before = now;
    simulate(Math.min(1 / 30, Math.max(1 / 240, gap)));
    draw();
    tune(now, gap);
    if (!window.nightLight.paused) requestAnimationFrame(frame);
  }
  // For screenshots and tests: step the scene by an exact amount of time.
  window.nightLight = {
    paused: false,
advance(seconds, path, skipDraw) { for (let t = 0; t < seconds; t += 1 / 30) { if (path) { pointer = path(t / seconds); pointerAt = clock; } simulate(1 / 30); } if (!skipDraw) draw(); },
  };
  if (still) { // one calm, fully lit frame
    window.nightLight.paused = true;
    clock = LAND - .01; head[0] = PLAZA[0]; head[1] = PLAZA[1];
    const settle = () => { for (let i = 0; i < 90; i++) simulate(1 / 30); draw(); };
    settle();
    addEventListener("resize", draw);
    for (const el of [...buttons, $("close")]) el.addEventListener("click", () => settle());
  } else requestAnimationFrame((now) => { before = now; frame(now); });
}
}
