// The homepage is one long scroll, and each of its sections belongs to an island. This
// file reads how far the visitor has scrolled and owns navigation, labels and addresses.
// scene.js reads the result to steer the light and the camera, and fills in `changed`
// and `toWorld`.

// Addresses the earlier homepage used.
const MOVED = {
  publications: "research", "topic-learning": "research", "topic-robotics": "safe-manipulation", "topic-signals": "projects", "topic-software": "projects",
  "project-paper": "online-learning", "project-robotics": "safe-manipulation", "project-pynol": "pynol",
  "project-cs289": "earnings-calls", "project-not-my-fault": "not-my-fault",
};

export function createSections() {
  // label: where the name sits; heart: where the light goes; look: what the camera
  // frames; reach: half-size of the clickable area. The first four follow the order
  // of `isles` in the scene shader.
  const places = [
    { id: "research", label: [.215, .345], heart: [.265, .2], look: [.255, .07], reach: [.17, .2] },
    { id: "contact", label: [.715, .36], heart: [.73, .21], look: [.755, .19], reach: [.17, .2] },
    { id: "projects", label: [.235, .765], heart: [.25, .61], look: [.25, .615], reach: [.17, .2] },
    { id: "experience", label: [.755, .785], heart: [.785, .62], look: [.79, .63], reach: [.17, .2] },
    { id: "about", label: [.522, .535], heart: [.522, .455], look: [.522, .45], reach: [.075, .075] },
  ];
  const root = document.documentElement, { body } = document, all = (q, from = document) => [...from.querySelectorAll(q)];
  const narrow = matchMedia("(max-width: 900px), (max-aspect-ratio: 1/1)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const main = document.querySelector("main"), reading = document.querySelector(".reading"), world = document.getElementById("world");
  root.classList.add("js");
  const site = {
    places, chosen: -1, beckon: -1,
    size: [innerWidth, innerHeight], // of the scene, which ignores a phone's folding address bar
    free: { x0: 0, x1: 1, y0: 0, y1: 1 }, // the part of the window the text leaves open
    shown: [1, 1], // how much of the scene's width and height the text leaves visible; see .shade
    stars: [], lanterns: [], lit: {}, pointed: null, changed() {}, signal() {}, toWorld: null,
  };
  const labels = document.getElementById("labels");
  const label = (tag, text, kind) => { const el = document.createElement(tag); el.textContent = text; el.className = kind; labels.append(el); return el; };

  for (const [i, place] of places.entries()) {
    place.part = document.getElementById(place.id);
    place.text = place.part.querySelector(".text");
    place.link = document.querySelector(`nav a[href="#${place.id}"]`);
    place.el = label("a", place.link.textContent, "place"); // always the same name as the navigation
    const note = document.createElement("small");
    note.textContent = place.part.dataset.note; place.el.append(note);
    place.el.href = `#${place.id}`; place.el.tabIndex = -1;
    const call = () => { site.beckon = i; mark(i); }, rest = () => { if (site.beckon === i) site.beckon = -1; mark(-1); };
    place.link.addEventListener("pointerenter", call); place.link.addEventListener("focus", call);
    place.link.addEventListener("pointerleave", rest); place.link.addEventListener("blur", rest);
  }
  const route = all(".part").map((part) => places.findIndex((place) => place.part === part)); // in reading order
  function mark(i) { places.forEach((place, j) => place.el.classList.toggle("hot", i === j)); }

  // Research items are stars in the constellation, projects are lanterns over the workshop,
  // both left to right in the order of the list. Only the one being read, or the one
  // being pointed at, is bright and named.
  function beacons(kind, attribute, spot) {
    const items = all(`[data-${attribute}]`);
    site[kind] = items.map((item, i) => {
      const beacon = { at: spot(i, items.length), el: label("span", item.dataset[attribute], "mark"), item, glow: 0 };
      item.addEventListener("pointerenter", () => { site.pointed = beacon; });
      item.addEventListener("pointerleave", () => { if (site.pointed === beacon) site.pointed = null; });
      return beacon;
    });
    site.lit[kind] = site[kind][0];
  }
  beacons("stars", "star", (i) => [[.13, -.165], [.205, -.125], [.308, -.15], [.265, -.20]][i % 4]);
  beacons("lanterns", "lantern", (i, n) => { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [.25 + Math.min(.135, .035 * n) * t, .42 + .012 * n * t * t / 2]; });

  // Where the scene shows beside the text: a column on the left, or a window above it on
  // narrow screens.
  function measure() {
    const [w, h] = site.size = [world.clientWidth || innerWidth, world.clientHeight || innerHeight], place = places[site.chosen];
    if (!place) site.free = { x0: 0, x1: 1, y0: 0, y1: 1 };
    else if (narrow.matches) site.free = { x0: 0, x1: 1, y0: 0, y1: place.text.offsetTop / h };
    else site.free = { x0: 0, x1: reading.offsetLeft / w + .02, y0: 60 / h, y1: 1 };
  }
  function choose(i) {
    if (i === site.chosen) return false;
    places[site.chosen]?.link.removeAttribute("aria-current");
    places[i]?.link.setAttribute("aria-current", "true");
    site.chosen = i; site.beckon = -1; site.pointed = null; mark(-1);
    body.classList.toggle("zoomed", i >= 0);
    measure();
    return true;
  }

  // The section crossing the middle of the window is the one being read.
  let travelling = false, height = 0, steadyUntil = performance.now() + 1500;
  function read() {
    const h = innerHeight, line = h * (narrow.matches ? .62 : .5), top = (el) => el.getBoundingClientRect().top;
    const dark = Math.max(0, Math.min(1, (h - top(reading)) / (h * .6)));
    root.style.setProperty("--read", dark.toFixed(3));
    const moved = scrollY - height;
    if (Math.abs(moved) > 6) {
      const on = moved > 0 && performance.now() > steadyUntil && top(reading) < h * .4 && scrollY + h < root.scrollHeight - 80;
      body.classList.toggle("away", on); // reading on; a jump keeps the navigation in place
      height = scrollY;
    }
    if (travelling) return;
    const at = route.findLast((i) => top(places[i].part) <= line) ?? -1;
    let changed = choose(at);
    for (const kind of ["stars", "lanterns"]) {
      const beacon = site[kind].findLast(({ item }) => top(item) <= line) || site[kind][0];
      if (beacon !== site.lit[kind]) { site.lit[kind] = beacon; changed = true; }
    }
    const over = narrow.matches && places.some(({ text }) => { const box = text.getBoundingClientRect(); return box.top <= -74 && box.bottom >= h + 60; });
    site.shown = dark < 1 ? [1, 1] : over ? [0, 0] : narrow.matches ? [1, .68] : [reading.offsetLeft / site.size[0] + .15, 1];
    if (changed) site.changed();
  }
  addEventListener("scroll", read, { passive: true });

  // A neighbour is scrolled to. For anything further the text fades out and in again
  // while the camera flies straight there, rather than past every island on the way.
  function go(hash) {
    const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : body;
    if (!el) return;
    const arrive = (behavior) => {
      if (el === body) scrollTo({ top: 0, behavior }); else el.scrollIntoView({ behavior });
      const heading = el.querySelector("h1, h2, h3");
      heading.tabIndex = -1; heading.focus({ preventScroll: true });
    };
    try { history.pushState(null, "", hash.length > 1 ? hash : location.pathname + location.search); } catch { /* the page may not own its address */ }
    const distance = el === body ? scrollY : Math.abs(el.getBoundingClientRect().top);
    steadyUntil = performance.now() + 1200;
    if (calm.matches) return arrive("instant");
    if (distance < innerHeight * 1.3) return arrive("smooth");
    travelling = true;
    main.classList.add("leaving");
    if (choose(places.findIndex((place) => place.part.contains(el)))) site.changed();
    setTimeout(() => { arrive("instant"); main.classList.remove("leaving"); travelling = false; read(); }, 260);
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(link.getAttribute("href"));
  });
  const old = () => {
    const name = location.hash.slice(1);
    if (Object.hasOwn(MOVED, name)) document.getElementById(MOVED[name]).scrollIntoView({ behavior: "instant" });
  };
  addEventListener("hashchange", old);
  const size = () => { for (const { el } of [...site.stars, ...site.lanterns]) el.inset = el.offsetWidth / 2 + 8; };
  const settle = () => { measure(); size(); read(); };
  addEventListener("resize", settle); document.fonts?.ready.then(settle);
  for (const link of all("#contact li a")) link.addEventListener("pointerenter", () => site.signal());

  const locate = (e) => site.toWorld([e.clientX / site.size[0], e.clientY / site.size[1]]);
  function beaconUnder(e) {
    const id = places[site.chosen]?.id, list = id === "projects" ? site.lanterns : id === "research" ? site.stars : [];
    const [x, y] = locate(e);
    return list.find(({ now, at }) => { const [u, v] = now || at; return Math.hypot((x - u) / .032, (y - v) / .05) < 1; }) || null;
  }
  // The islands themselves can be clicked, and so can a star or a lantern.
  function under(e) {
    const [x, y] = locate(e);
    let best = -1, least = 1;
    places.forEach(({ heart, reach }, i) => {
      const d = Math.hypot((x - heart[0]) / reach[0], (y - heart[1]) / reach[1]);
      if (d < least) { best = i; least = d; }
    });
    return best;
  }
  const isScene = (el) => el === body || el === root || el === world || el.classList?.contains("sky");
  addEventListener("click", (e) => {
    if (!isScene(e.target) || !site.toWorld || !body.classList.contains("landed")) return;
    const beacon = beaconUnder(e), i = under(e);
    if (beacon) go(`#${beacon.item.id}`); else if (i >= 0 && i !== site.chosen) go(`#${places[i].id}`);
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !site.toWorld) return;
    const scene = isScene(e.target), i = scene ? under(e) : -1, beacon = scene ? beaconUnder(e) : null;
    if (scene) site.pointed = beacon;
    body.classList.toggle("over", !!beacon || (i >= 0 && i !== site.chosen));
    if (scene && site.chosen < 0) mark(i);
  });

  site.put = (el, x, y, centre, view, inset = 0) => { // inset keeps a name inside the window
    const [w, h] = site.size, left = ((x - centre[0]) / view[0] + .5) * w;
    el.style.transform = `translate(${inset ? Math.max(inset, Math.min(w - inset, left)) : left}px,${((y - centre[1]) / view[1] + .5) * h}px) translate(-50%,-50%)`;
  };
  site.isScene = isScene;
  old(); settle();
  return site;
}
