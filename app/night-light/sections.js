// Each section of the site lives on one island. This file owns the page around the
// scene: navigation, panels, labels and addresses. scene.js reads the result to steer
// the light and the camera, and fills in `changed` and `toWorld`.

// Addresses the earlier homepage used.
const MOVED = {
  publications: "research", "topic-learning": "research", "topic-robotics": "research", "topic-signals": "projects", "topic-software": "projects",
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
  const root = document.documentElement, all = (q, from = document) => [...from.querySelectorAll(q)];
  root.classList.add("js");
  const site = {
    places, chosen: -1, beckon: -1,
    free: { x0: 0, x1: 1, y0: 0, y1: 1 }, // the part of the window the panel leaves open
    stars: [], lanterns: [], lit: {}, pointed: null, changed() {}, signal() {}, toWorld: null,
  };
  const labels = document.getElementById("labels");
  const label = (tag, text, kind) => { const el = document.createElement(tag); el.textContent = text; el.className = kind; labels.append(el); return el; };

  for (const [i, place] of places.entries()) {
    place.panel = document.getElementById(place.id);
    place.link = document.querySelector(`nav a[href="#${place.id}"]`);
    place.el = label("a", place.link.textContent, "place"); // always the same name as the navigation
    const note = document.createElement("small");
    note.textContent = place.panel.dataset.note; place.el.append(note);
    place.el.href = `#${place.id}`; place.el.tabIndex = -1;
    const call = () => { site.beckon = i; mark(i); }, rest = () => { if (site.beckon === i) site.beckon = -1; mark(-1); };
    place.link.addEventListener("pointerenter", call); place.link.addEventListener("focus", call);
    place.link.addEventListener("pointerleave", rest); place.link.addEventListener("blur", rest);
  }
  function mark(i) { places.forEach((place, j) => place.el.classList.toggle("hot", i === j)); }

  // Research items are stars in the constellation, projects are lanterns over the workshop,
  // both left to right in the order of the list. Only the chosen one (at first, the first)
  // or the one being pointed at is bright and named.
  function beacons(kind, attribute, spot) {
    const items = all(`[data-${attribute}]`);
    site[kind] = items.map((item, i) => {
      const beacon = { at: spot(i, items.length), el: label("span", item.dataset[attribute], "mark"), item, glow: 0 };
      for (const type of ["pointerenter", "focusin"]) item.addEventListener(type, () => { site.pointed = beacon; });
      for (const type of ["pointerleave", "focusout"]) item.addEventListener(type, () => { if (site.pointed === beacon) site.pointed = null; });
      return beacon;
    });
    site.lit[kind] = site[kind][0];
  }
  function pick(item) {
    for (const kind of ["stars", "lanterns"]) for (const beacon of site[kind]) {
      beacon.item.classList.toggle("picked", beacon.item === item);
      if (beacon.item === item) site.lit[kind] = beacon;
    }
    item?.scrollIntoView({ block: "nearest" });
    site.changed();
  }
  beacons("stars", "star", (i) => [[.13, -.165], [.205, -.125], [.308, -.15], [.265, -.20]][i % 4]);
  beacons("lanterns", "lantern", (i, n) => { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [.25 + Math.min(.135, .035 * n) * t, .42 + .012 * n * t * t / 2]; });

  function measure() {
    const free = site.free = { x0: 0, x1: 1, y0: 0, y1: 1 };
    if (site.chosen < 0) return;
    const { panel } = places[site.chosen], w = innerWidth, h = innerHeight;
    if (panel.offsetWidth > w * .8) free.y1 = panel.offsetTop / h;
    else {
      free.y0 = 60 / h;
      if (panel.classList.contains("right")) free.x1 = panel.offsetLeft / w; else free.x0 = (panel.offsetLeft + panel.offsetWidth) / w;
    }
  }
  function show(i, { item = null, focus = true } = {}) {
    const before = site.chosen;
    if (i !== before) {
      if (before >= 0) { places[before].panel.classList.remove("open"); places[before].link.removeAttribute("aria-current"); }
      site.chosen = i; site.beckon = -1; site.pointed = null; mark(-1);
      document.body.classList.toggle("zoomed", i >= 0);
      if (i >= 0) {
        const { panel, link } = places[i];
        panel.classList.add("open"); panel.scrollTop = 0;
        link.setAttribute("aria-current", "true");
        if (focus && !item) panel.querySelector("h2").focus({ preventScroll: true });
      } else if (focus) { places[before].link.focus({ preventScroll: true }); site.beckon = -1; mark(-1); }
    }
    measure(); pick(item);
    if (item && focus) item.querySelector("a").focus({ preventScroll: true });
  }
  // An address names a section, or one item inside it.
  function find(hash) {
    const name = hash.slice(1), id = Object.hasOwn(MOVED, name) ? MOVED[name] : name, el = id ? document.getElementById(id) : null, panel = el?.closest(".panel");
    return [places.findIndex((place) => place.panel === panel), { item: el?.closest("[data-star], [data-lantern]") || null }];
  }
  function go(hash) {
    const [i, { item }] = find(hash);
    if (i === site.chosen && !item) return;
    try { history.pushState(null, "", i < 0 ? location.pathname + location.search : hash); } catch { /* the page may not own its address */ }
    show(i, { item });
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(link.getAttribute("href"));
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") go("#"); });
  for (const type of ["popstate", "hashchange"]) addEventListener(type, () => show(...find(location.hash)));
  const size = () => { for (const { el } of [...site.stars, ...site.lanterns]) el.inset = el.offsetWidth / 2 + 8; };
  addEventListener("resize", () => { measure(); size(); });
  size(); document.fonts?.ready.then(size);
  for (const link of all("#contact li a")) link.addEventListener("pointerenter", () => site.signal());

  function beaconUnder(e) {
    const id = places[site.chosen]?.id, list = id === "projects" ? site.lanterns : id === "research" ? site.stars : [];
    const [x, y] = site.toWorld([e.clientX / innerWidth, e.clientY / innerHeight]);
    return list.find(({ now, at }) => { const [u, v] = now || at; return Math.hypot((x - u) / .032, (y - v) / .05) < 1; }) || null;
  }
  // The islands themselves can be clicked, and a click on open sky goes back.
  function under(e) {
    const [x, y] = site.toWorld([e.clientX / innerWidth, e.clientY / innerHeight]);
    let best = -1, least = 1;
    places.forEach(({ heart, reach }, i) => {
      const d = Math.hypot((x - heart[0]) / reach[0], (y - heart[1]) / reach[1]);
      if (d < least) { best = i; least = d; }
    });
    return best;
  }
  const isScene = (el) => el === document.body || el === root || el.id === "world";
  addEventListener("click", (e) => {
    if (!isScene(e.target) || !site.toWorld || !document.body.classList.contains("landed")) return;
    const beacon = beaconUnder(e), i = under(e);
    if (beacon) pick(beacon.item);
    else go(i < 0 ? "#" : `#${places[i].id}`);
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !site.toWorld || !isScene(e.target)) return;
    const i = under(e), beacon = beaconUnder(e);
    site.pointed = beacon;
    document.body.classList.toggle("over", !!beacon || (i >= 0 && i !== site.chosen));
    if (site.chosen < 0) mark(i);
  });

  site.put = (el, x, y, centre, view, inset = 0) => { // inset keeps a name inside the window
    const left = ((x - centre[0]) / view[0] + .5) * innerWidth;
    el.style.transform = `translate(${inset ? Math.max(inset, Math.min(innerWidth - inset, left)) : left}px,${((y - centre[1]) / view[1] + .5) * innerHeight}px) translate(-50%,-50%)`;
  };
  site.isScene = isScene;
  { const [i, { item }] = find(location.hash); if (i >= 0) show(i, { item, focus: false }); }
  return site;
}
