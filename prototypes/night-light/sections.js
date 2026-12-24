"use strict";
// Each section of the site lives on one island. This file owns the page around the
// scene: navigation, panels, labels and addresses. main.js reads SITE to steer the
// light and the camera, and fills in `changed` and `toWorld`.
const SITE = (() => {
  // label: where the name sits; heart: where the light goes; look: what the camera
  // frames; reach: half-size of the clickable area. The first four follow the order
  // of `isles` in the scene shader.
  const places = [
    { id: "publications", label: [.215, .345], heart: [.265, .2], look: [.255, .07], reach: [.17, .2] },
    { id: "contact", label: [.715, .36], heart: [.73, .21], look: [.755, .19], reach: [.17, .2] },
    { id: "projects", label: [.235, .765], heart: [.25, .61], look: [.25, .615], reach: [.17, .2] },
    { id: "experience", label: [.755, .785], heart: [.785, .62], look: [.79, .63], reach: [.17, .2] },
    { id: "about", label: [.522, .535], heart: [.522, .455], look: [.522, .45], reach: [.075, .075] },
  ];
  const root = document.documentElement, all = (q, from = document) => [...from.querySelectorAll(q)];
  root.classList.add("js");
  const site = {
    places, chosen: -1, beckon: -1, lure: null,
    free: { x0: 0, x1: 1, y0: 0, y1: 1 }, // the part of the window the panel leaves open
    star: null, lanterns: [], lit: null, pointed: null, changed() {}, signal() {}, toWorld: null,
  };
  const labels = document.getElementById("labels");
  const label = (tag, text, kind) => { const el = document.createElement(tag); el.textContent = text; el.className = kind; labels.append(el); return el; };

  for (const [i, place] of places.entries()) {
    place.panel = document.getElementById(place.id);
    place.link = document.querySelector(`nav a[href="#${place.id}"]`);
    place.el = label("a", place.link.textContent, "place"); // always the same name as the navigation
    place.el.href = `#${place.id}`; place.el.tabIndex = -1;
    const call = () => { site.beckon = i; mark(i); }, rest = () => { if (site.beckon === i) site.beckon = -1; mark(-1); };
    place.link.addEventListener("pointerenter", call); place.link.addEventListener("focus", call);
    place.link.addEventListener("pointerleave", rest); place.link.addEventListener("blur", rest);
  }
  function mark(i) { places.forEach((place, j) => place.el.classList.toggle("hot", i === j)); }

  // A paper is a star in the constellation; a project is a lantern over the workshop.
  const lure = (item, target) => {
    item.addEventListener("pointerenter", () => { site.lure = target; });
    item.addEventListener("pointerleave", () => { if (site.lure === target) site.lure = null; });
  };
  for (const item of all("[data-star]")) {
    site.star = { at: [.205, -.125], el: label("span", item.dataset.star, "mark"), glow: 0 };
    lure(item, site.star);
  }
  // The lanterns hang in one shallow arc, left to right in the order of the list. Only the
  // open project, or the one being pointed at, is bright and named.
  const items = all("[data-lantern]"), middle = (items.length - 1) / 2;
  for (const [i, item] of items.entries()) {
    const t = middle ? (i - middle) / middle : 0;
    const lantern = { at: [.25 + .135 * t, .435 + .03 * t * t], el: label("span", item.dataset.lantern, "mark"), item };
    site.lanterns.push(lantern);
    item.addEventListener("pointerenter", () => { site.pointed = lantern; });
    item.addEventListener("pointerleave", () => { if (site.pointed === lantern) site.pointed = null; });
    item.addEventListener("toggle", () => {
      if (item.open) site.lit = lantern; else if (site.lit === lantern) site.lit = null;
      measure(); site.changed();
    });
    if (item.open) site.lit = lantern;
  }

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
  function show(i, { focus = true } = {}) {
    const before = site.chosen;
    if (i === before) return;
    if (before >= 0) { places[before].panel.classList.remove("open"); places[before].link.removeAttribute("aria-current"); }
    site.chosen = i; site.beckon = -1; site.lure = site.pointed = null; mark(-1);
    document.body.classList.toggle("zoomed", i >= 0);
    if (i >= 0) {
      const { panel, link } = places[i];
      panel.classList.add("open"); panel.scrollTop = 0;
      link.setAttribute("aria-current", "true");
      if (focus) panel.querySelector("h2").focus({ preventScroll: true });
    } else if (focus) { places[before].link.focus({ preventScroll: true }); site.beckon = -1; mark(-1); }
    measure(); site.changed();
  }
  const find = (hash) => places.findIndex((place) => `#${place.id}` === hash);
  function go(i) {
    if (i === site.chosen) return;
    try { history.pushState(null, "", i < 0 ? location.pathname + location.search : `#${places[i].id}`); } catch { /* the page may not own its address */ }
    show(i);
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    go(find(link.getAttribute("href")));
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") go(-1); });
  for (const type of ["popstate", "hashchange"]) addEventListener(type, () => show(find(location.hash)));
  const size = () => { for (const { el } of site.lanterns) el.inset = el.offsetWidth / 2 + 8; };
  addEventListener("resize", () => { measure(); size(); });
  size(); document.fonts?.ready.then(size);
  for (const link of all("#contact li a")) link.addEventListener("pointerenter", () => site.signal());

  function lanternUnder(e) {
    if (site.chosen < 0 || places[site.chosen].id !== "projects") return null;
    const [x, y] = site.toWorld([e.clientX / innerWidth, e.clientY / innerHeight]);
    return site.lanterns.find(({ now }) => now && Math.hypot((x - now[0]) / .032, (y - now[1]) / .05) < 1) || null;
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
    const lantern = lanternUnder(e);
    if (!lantern) { go(under(e)); return; }
    lantern.item.open = true;
    lantern.item.scrollIntoView({ block: "nearest" });
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !site.toWorld || !isScene(e.target)) return;
    const i = under(e), lantern = lanternUnder(e);
    site.pointed = lantern;
    document.body.classList.toggle("over", !!lantern || (i >= 0 && i !== site.chosen));
    if (site.chosen < 0) mark(i);
  });

  site.put = (el, x, y, centre, view, inset = 0) => { // inset keeps a name inside the window
    const left = ((x - centre[0]) / view[0] + .5) * innerWidth;
    el.style.transform = `translate(${inset ? Math.max(inset, Math.min(innerWidth - inset, left)) : left}px,${((y - centre[1]) / view[1] + .5) * innerHeight}px) translate(-50%,-50%)`;
  };
  site.isScene = isScene;
  show(find(location.hash), { focus: false });
  return site;
})();
