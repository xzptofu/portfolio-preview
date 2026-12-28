// The homepage is a white card over the scene, and each of its sections belongs to an
// island. This file brings the card in, reads how far the visitor has scrolled and owns
// navigation, labels and addresses. scene.js reads the result to steer the light and the
// camera, fills in `changed` and `toWorld`, and calls `arrived` once the opening is over.

// Addresses the earlier homepage used.
const MOVED = {
  publications: "research", "topic-learning": "research", "topic-robotics": "safe-manipulation", "topic-signals": "projects", "topic-software": "projects",
  "project-paper": "online-learning", "project-robotics": "safe-manipulation", "project-pynol": "pynol",
  "project-cs289": "earnings-calls", "project-not-my-fault": "not-my-fault",
};

export function createSections() {
  // label: where the name sits; heart: where the light goes; look: what the camera
  // frames above the text, and plate: beside it; reach: half-size of the
  // clickable area. The first four follow the order
  // of `isles` in the scene shader.
  const places = [
    { id: "research", label: [.215, .345], heart: [.265, .2], look: [.255, .07], plate: [.235, .125], reach: [.17, .2] },
    { id: "contact", label: [.715, .36], heart: [.73, .21], look: [.755, .19], plate: [.755, .16], reach: [.17, .2] },
    { id: "projects", label: [.235, .765], heart: [.25, .61], look: [.25, .615], plate: [.25, .59], reach: [.17, .2] },
    { id: "experience", label: [.755, .785], heart: [.785, .62], look: [.79, .63], plate: [.785, .60], reach: [.17, .2] },
    { id: "about", label: [.522, .535], heart: [.522, .455], look: [.522, .45], plate: [.30, .41], reach: [.075, .075] },
  ];
  const root = document.documentElement, { body } = document, all = (q, from = document) => [...from.querySelectorAll(q)];
  const narrow = matchMedia("(max-width: 900px), (max-aspect-ratio: 1/1)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const main = document.querySelector("main"), reading = document.querySelector(".reading"), world = document.getElementById("world"), view = document.querySelector(".view"), card = document.querySelector(".card");
  let moving = 0, travelling = false; // until when the text comes or goes, and whether a jump is under way
  const site = {
    places, chosen: -1, beckon: -1, aside: false, // whether the card is out of the way
    narrow: () => narrow.matches,
    size: [innerWidth || 1440, innerHeight || 900], // of the scene, which ignores a phone's folding address bar; never zero
    card: null, // where the card lies; on narrow screens the text comes in sheets instead
    shown: 1, // how much of the scene's height the sheets leave visible
    foot: 0, // the share of the scene's height behind a phone's navigation
    pan: null, // where a finger has pulled the whole view to
    scrolling: false, missing: -1, // on a phone: whether the page is moving, and a picture that is in view but not drawn yet
    stars: [], lanterns: [], lit: {}, pointed: null, changed() {}, signal() {}, arrived() {}, cut() {}, keep() {}, moved() {}, toWorld: null,
  };
  const labels = document.getElementById("labels");
  const label = (tag, text, kind) => { const el = document.createElement(tag); el.textContent = text; el.className = kind; labels.append(el); return el; };

  for (const [i, place] of places.entries()) {
    place.part = document.getElementById(place.id);
    place.text = place.part.querySelector(".text");
    place.link = document.querySelector(`nav a[href="#${place.id}"]`);
    place.el = label("a", place.link.textContent, "place"); // always the same name as the navigation
    place.el.href = `#${place.id}`; place.el.tabIndex = -1;
    const call = () => { site.beckon = i; mark(i); }, rest = () => { if (site.beckon === i) site.beckon = -1; mark(-1); };
    place.link.addEventListener("pointerenter", call); place.link.addEventListener("focus", call);
    place.link.addEventListener("pointerleave", rest); place.link.addEventListener("blur", rest);
  }
  // On a phone the page has a window onto every island, and each window holds a picture of
  // its own that scrolls like any other. The living scene lies over the one in view. It
  // moves on only when the page is at rest, so nothing flies past or has to keep up with a finger.
  const OVER = 20; // how far a picture reaches under the rounded sheets above and below it
  const sky = world.parentNode, pictures = document.createElement("div");
  pictures.id = "pictures"; pictures.setAttribute("aria-hidden", "true"); sky.before(pictures);
  for (const place of places) { place.picture = document.createElement("canvas"); place.ready = false; pictures.append(place.picture); }
  const flowing = site.flowing = () => narrow.matches && !site.aside;
  const inView = ({ at, open }) => Math.min(innerHeight, at + open - scrollY) - Math.max(0, at - scrollY);
  const arriving = site.arriving = () => performance.now() < moving;
  site.missingNext = () => { const from = route.indexOf(site.chosen); return route.map((_, i) => route[(from + 1 + i) % route.length]).find((i) => !places[i].ready) ?? -1; };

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

  // Where the scene shows beside the text: left of the card, or above it on narrow screens.
  function measure() {
    if (!world.clientWidth || !world.clientHeight) return; // the window is folded away: keep what was known
    const [w, h] = site.size = [world.clientWidth, world.clientHeight];
    site.card = narrow.matches ? null : card.getBoundingClientRect();
    site.foot = narrow.matches ? (h - innerHeight + document.querySelector("header").offsetHeight) / h : 0;
    const start = reading.getBoundingClientRect().top;
    if (narrow.matches) for (const place of places) {
      const at = place.part.getBoundingClientRect().top - start - OVER, open = place.text.offsetTop + 2 * OVER, { style } = place.picture;
      if (open !== place.open || w !== place.across) place.ready = false;
      Object.assign(place, { at, open, across: w });
      style.top = `${at}px`; style.height = `${open}px`;
      if (site.painted) { // no living scene: the painting itself, moved to the island
        const tall = h * .9, wide = tall * 1672 / 941;
        style.background = ["front", "back"].map((name) => `url(${site.painted}${name}.webp) ${Math.min(0, Math.max(w - wide, w / 2 - place.look[0] * wide))}px ${Math.min(0, open / 2 - place.look[1] * tall)}px/auto ${tall}px`).join();
      }
    }
  }
  site.room = (place) => { // the part of the scene that a place has to itself
    const [w, h] = site.size;
    if (!place) return { x0: 0, x1: 1, y0: 0, y1: 1 };
    if (narrow.matches) return { x0: 0, x1: 1, y0: OVER / h, y1: (place.open - OVER) / h };
    return { x0: 0, x1: site.card.left / w, y0: 50 / h, y1: 1 };
  };
  // Lays the scene over the picture of the chosen place, or over the window. `hold` keeps
  // what it shows where it was on the screen.
  function anchor(hold) {
    const from = world.getBoundingClientRect().top, place = flowing() ? places[site.chosen] : null;
    body.classList.toggle("flow", !!place);
    sky.style.top = labels.style.top = place ? `${place.at}px` : "";
    sky.style.setProperty("--open", place && !arriving() ? `${place.open}px` : "100%");
    if (hold) site.moved(world.getBoundingClientRect().top - from);
  }
  // The page is at rest: the scene goes to the first window that shows well, or to the one that shows most.
  function stay(soft = true) {
    site.scrolling = false;
    if (!flowing() || travelling) return;
    const seen = places.map(inView), best = route.find((i) => seen[i] > places[i].open * .6) ?? seen.indexOf(Math.max(...seen)), first = site.chosen < 0;
    if (first) { choose(best); anchor(true); look(); site.changed(); }
    else if (best !== site.chosen && seen[best] > 2 * OVER) {
      if (seen[site.chosen] > 0) site.keep(site.chosen);
      choose(best); anchor(); look(); site.cut();
      if (soft && !calm.matches) for (const el of [sky, labels]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: "ease-out" });
    } else anchor();
    look();
  }
  function look() { // what there is to draw
    if (!narrow.matches || site.aside || arriving() || site.chosen < 0) { site.shown = 1; site.missing = -1; return; }
    site.shown = inView(places[site.chosen]) > 0 ? Math.min(1, places[site.chosen].open / site.size[1]) : 0;
    site.missing = places.findIndex((place, i) => i !== site.chosen && !place.ready && inView(place) > 0);
  }
  let marked = -1;
  function follow(i) { // the navigation names what is being read
    if (i === marked) return;
    places[marked]?.link.removeAttribute("aria-current");
    places[i]?.link.setAttribute("aria-current", "true");
    marked = i;
  }
  function choose(i) {
    if (i === site.chosen) return false;
    site.chosen = i; site.beckon = -1; site.pointed = null; mark(-1);
    measure();
    return true;
  }

  // A first visit opens on the whole scene, then the card comes in by itself, or at once
  // when the visitor scrolls. Afterwards it can be put aside to look at all the islands.
  let arrival = 0;
  function show(away, byHand = false) {
    clearTimeout(arrival);
    if (away === site.aside) return;
    site.aside = away; site.pan = null; moving = performance.now() + 1600;
    body.classList.toggle("wide", away); body.classList.toggle("opening", away && !byHand);
    reading.inert = away && byHand;
    view.textContent = away ? "Back to the page" : "See all the islands";
    if (away && narrow.matches) { choose(-1); anchor(true); look(); site.changed(); }
    setTimeout(() => { read(); stay(); }, 1650); read(); stay();
  }
  view.addEventListener("click", () => show(!site.aside, true));
  const opening = () => body.classList.contains("opening");
  const wake = (far) => { if (site.aside && (opening() || performance.now() > moving - 700) && Math.abs(far) > 3) show(false); };
  addEventListener("wheel", (e) => wake(e.deltaY), { passive: true });
  // On a phone the whole view is wider than the screen: a finger pulls it sideways, and a
  // swipe up or down brings the text back.
  let finger = null;
  addEventListener("touchstart", ({ touches: [t] }) => { finger = { x: t.clientX, y: t.clientY, from: site.toWorld?.([.5, .5])[0] }; }, { passive: true });
  addEventListener("touchmove", ({ touches: [t] }) => {
    if (!site.aside || !finger) return;
    const across = t.clientX - finger.x, down = t.clientY - finger.y;
    if (opening()) return wake(9);
    // Each touch keeps the direction in which it set out.
    finger.way ??= Math.abs(across) > 10 && Math.abs(across) > Math.abs(down) ? "across" : Math.abs(down) > 24 ? "down" : undefined;
    if (finger.way === "down") return wake(9);
    if (finger.way && site.toWorld) site.pan = finger.from - across / site.size[0] * (site.toWorld([1, 0])[0] - site.toWorld([0, 0])[0]);
  }, { passive: true });
  addEventListener("keydown", (e) => {
    const keys = opening() ? ["Tab", "Escape", "ArrowDown", "PageDown", "End", " "] : ["Escape", "ArrowDown", "PageDown"];
    if (site.aside && keys.includes(e.key)) show(false);
  });

  // The section crossing a line across the window is the one being read. At the very top
  // that line starts higher, because the page opens with two sections in view.
  let height = 0, steadyUntil = performance.now() + 1500;
  function read() {
    const h = innerHeight, top = (el) => el.getBoundingClientRect().top;
    const line = narrow.matches ? Math.min(h * .8, h * .4 + scrollY * 1.5) : Math.min(h * .36, 120 + scrollY * 1.5);
    const moved = scrollY - height;
    if (Math.abs(moved) > 6) {
      const on = moved > 0 && performance.now() > steadyUntil && scrollY > 40 && scrollY + h < root.scrollHeight - 80;
      body.classList.toggle("away", on); // reading on; a jump keeps the navigation in place
      height = scrollY;
    }
    if (travelling) return;
    // Items can be only a few lines long, so theirs is just below where a jump stops (14 or 64 px).
    const itemLine = Math.min(line, narrow.matches ? 90 : 140);
    const now = site.aside ? -1 : route.findLast((i) => (narrow.matches ? places[i].at - scrollY : top(places[i].text)) <= line) ?? route[0];
    follow(now);
    let changed = !flowing() && choose(now);
    for (const kind of ["stars", "lanterns"]) {
      const beacon = site[kind].findLast(({ item }) => top(item) <= itemLine) || site[kind][0];
      if (beacon !== site.lit[kind]) { site.lit[kind] = beacon; changed = true; }
    }
    look();
    if (changed) site.changed();
  }
  let quiet = 0;
  addEventListener("scroll", () => {
    site.scrolling = flowing();
    clearTimeout(quiet); quiet = setTimeout(stay, 140);
    read();
  }, { passive: true });

  // A neighbour is scrolled to. For anything further the text fades out and in again
  // while the camera flies straight there, rather than past every island on the way.
  // On a phone everything fades, picture and all.
  function go(hash) {
    const el = hash.length > 1 ? document.getElementById(hash.slice(1)) : body, hidden = site.aside;
    if (!el) return;
    const down = (it) => it === body ? 0 : it.getBoundingClientRect().top - reading.getBoundingClientRect().top - (parseFloat(getComputedStyle(it).scrollMarginTop) || 0); // on a phone, however far the text has risen
    const arrive = (behavior) => {
      if (el === body) scrollTo({ top: 0, behavior }); else if (narrow.matches) scrollTo({ top: down(el), behavior }); else el.scrollIntoView({ behavior });
      const heading = el.querySelector("h1, h2, h3");
      heading.tabIndex = -1; heading.focus({ preventScroll: true });
    };
    try { history.pushState(null, "", hash.length > 1 ? hash : location.pathname + location.search); } catch { /* the page may not own its address */ }
    const distance = el === body ? scrollY : Math.abs(el.getBoundingClientRect().top);
    steadyUntil = performance.now() + 1200;
    if (hidden) { if (narrow.matches) scrollTo({ top: down(el), behavior: "instant" }); show(false); arrive("instant"); height = scrollY; return read(); }
    if (calm.matches) return arrive("instant");
    if (distance < (narrow.matches ? 60 : innerHeight * 1.3)) return arrive("smooth");
    travelling = true;
    const phone = narrow.matches, all = phone ? [main, sky, labels, pictures] : [main], next = places.findIndex((place) => place.part.contains(el));
    for (const el of all) el.classList.add("leaving");
    follow(next);
    if (!phone && choose(next)) site.changed();
    setTimeout(() => { arrive("instant"); travelling = false; read(); if (phone) stay(false); for (const el of all) el.classList.remove("leaving"); }, phone ? 340 : 260);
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
  addEventListener("hashchange", old); addEventListener("popstate", () => show(false));
  const size = () => { for (const { el } of [...site.stars, ...site.lanterns, ...places]) el.inset = el.offsetWidth / 2 + (el.className === "mark" ? 8 : -14); }; // a name on an island has a soft edge
  const settle = () => { measure(); size(); if (flowing()) stay(); else anchor(); read(); };
  addEventListener("resize", settle); document.fonts?.ready.then(settle);
  if (window.ResizeObserver) new ResizeObserver(() => { if (narrow.matches) { measure(); anchor(); } }).observe(reading); // an abstract was opened, say
  for (const link of all("#contact li a")) link.addEventListener("pointerenter", () => site.signal());

  site.at = (e) => [e.clientX / site.size[0], (e.clientY - world.getBoundingClientRect().top) / site.size[1]]; // on the scene, in shares of its size
  const locate = (e) => site.toWorld(site.at(e));
  function beaconUnder(e) {
    const id = places[site.chosen]?.id, list = id === "projects" ? site.lanterns : id === "research" ? site.stars : [];
    const [x, y] = locate(e);
    return list.find(({ now, at }) => { const [u, v] = now || at; return Math.hypot((x - u) / .032, (y - v) / .05) < 1; }) || null;
  }
  // The islands themselves can be clicked, and so can a star or a lantern. A click on
  // anything else in the scene puts the card aside, or brings it back.
  function under(e) {
    const [x, y] = locate(e);
    let best = -1, least = 1;
    places.forEach(({ heart, reach }, i) => {
      const d = Math.hypot((x - heart[0]) / reach[0], (y - heart[1]) / reach[1]);
      if (d < least) { best = i; least = d; }
    });
    return best;
  }
  const onCard = (x, y) => !site.aside && site.card && x > site.card.left && x < site.card.right && y > site.card.top && y < site.card.bottom;
  const onScene = ({ target: el, clientX, clientY }) => (el === body || el === root || el === world || el.classList?.contains("sky")) && !onCard(clientX, clientY);
  addEventListener("click", (e) => {
    if (!onScene(e) || !site.toWorld || !body.classList.contains("landed")) return;
    const window = flowing() ? places.find(({ at, open }) => e.clientY + scrollY > at && e.clientY + scrollY < at + open) : null;
    if (window && window !== places[site.chosen]) return go(`#${window.id}`);
    const beacon = beaconUnder(e), i = under(e);
    if (beacon) go(`#${beacon.item.id}`); else if (i >= 0 && i !== site.chosen) go(`#${places[i].id}`); else show(!site.aside, true);
  });
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !site.toWorld) return;
    const scene = onScene(e), i = scene ? under(e) : -1, beacon = scene ? beaconUnder(e) : null;
    if (scene) site.pointed = beacon;
    body.classList.toggle("over", !!beacon || (i >= 0 && i !== site.chosen));
    if (scene && site.chosen < 0) mark(i);
  });

  site.put = (el, x, y, centre, view, inset = 0) => { // inset keeps a name inside the open part
    const [w, h] = site.size, end = site.aside || !site.card ? w : site.card.left, left = ((x - centre[0]) / view[0] + .5) * w;
    el.style.transform = `translate(${inset ? Math.max(inset, Math.min(end - inset, left)) : left}px,${((y - centre[1]) / view[1] + .5) * h}px) translate(-50%,${el.className === "mark" ? "-.625em" : "-50%"})`; // a second line goes below the first
  };
  site.onScene = onScene;
  old();
  const back = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  if (!location.hash && scrollY < 10 && !back && !calm.matches) {
    show(true);
    arrival = setTimeout(() => show(false), Math.max(800, 3400 - performance.now())); // never keep anyone waiting for the scene
    site.arrived = () => { if (opening()) { clearTimeout(arrival); arrival = setTimeout(() => show(false), 600); } };
  }
  root.classList.add("js");
  site.settle = settle; settle();
  return site;
}
