/*
 * The art of Kestrel: the base as an isometric diorama, and the Martian sky.
 * No libraries; styles live in style.css ("The art" section).
 *
 *   const base = KestrelIso.draw(svg, { online: [1, 2, 3] });
 *   base.set(4, true);                 // light up system 4
 *   svg.addEventListener("system", (e) => e.detail.n);   // a structure was clicked
 *   KestrelIso.sky(el);                // stars, moons, a blue sunset, mesas, dust
 *
 * Systems are numbered like the checkpoints of the episode that builds them, and
 * every lit-able shape carries data-iso-cp="N", so book.js can light the base
 * from assets/progress.js the same way it lights the "your move" blocks.
 * Class names: ground .slab-t .slab-l .slab-r .grid · faces .f-t .f-l .f-r ·
 * details .win .door .lvl .panel .glass .leak .beacon .ring .dish .screen .bar ·
 * state g.iso-sys.cleared, .conduit.cleared, .tag.cleared.
 *
 * The base grows with the story: when an episode builds something new, add it
 * to SYSTEMS and draw it below, numbered by that episode's checkpoint.
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const S = 30, C = 0.866;
  const W = 14, D = 12;                         // ground size in tiles
  const OX = D * S * C + 30, OY = 120;           // where tile (0,0) lands
  const P = (x, y, z = 0) => [OX + (x - y) * S * C, OY + (x + y) * S * 0.5 - z * S];
  const pts = (a) => a.map(([x, y, z]) => P(x, y, z).map((n) => n.toFixed(1)).join(",")).join(" ");
  const RX = 1.2247 * S, RY = 0.7071 * S;        // a ground circle of radius 1, projected

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function box(g, x, y, z, w, d, h, cls = "") {
    el("polygon", { class: "f-r " + cls, points: pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]) }, g);
    el("polygon", { class: "f-l " + cls, points: pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]) }, g);
    el("polygon", { class: "f-t " + cls, points: pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]) }, g);
  }
  // A rectangle on the right face (x = X): y from a to b, z from c to d
  const onRight = (g, X, a, b, c, d, cls) => el("polygon", { class: cls, points: pts([[X, a, c], [X, b, c], [X, b, d], [X, a, d]]) }, g);
  // A rectangle on the left face (y = Y): x from a to b, z from c to d
  const onLeft = (g, Y, a, b, c, d, cls) => el("polygon", { class: cls, points: pts([[a, Y, c], [b, Y, c], [b, Y, d], [a, Y, d]]) }, g);

  function cyl(g, cx, cy, z, r, h, level) {
    const [tx, ty] = P(cx, cy, z + h), [bx, by] = P(cx, cy, z);
    const rx = r * RX, ry = r * RY;
    el("path", { class: "f-r cyl", d: `M${tx - rx},${ty} L${bx - rx},${by} A${rx},${ry} 0 0 0 ${bx + rx},${by} L${tx + rx},${ty} Z` }, g);
    if (level > 0) {
      const ly = by - level * h * S;
      el("path", { class: "lvl", d: `M${bx - rx * 0.98},${ly} L${bx - rx * 0.98},${by} A${rx * 0.98},${ry * 0.98} 0 0 0 ${bx + rx * 0.98},${by} L${bx + rx * 0.98},${ly} A${rx * 0.98},${ry * 0.98} 0 0 1 ${bx - rx * 0.98},${ly} Z` }, g);
    }
    el("ellipse", { class: "f-t", cx: tx, cy: ty, rx, ry }, g);
    el("ellipse", { class: "panel", cx: tx, cy: ty, rx: rx * 0.55, ry: ry * 0.55 }, g);
  }

  function dome(g, cx, cy, r, hgt, leakAt) {
    const [bx, by] = P(cx, cy, 0);
    const rx = r * RX, ry = r * RY, up = hgt * S;
    el("ellipse", { class: "f-l", cx: bx, cy: by, rx: rx * 1.04, ry: ry * 1.04 }, g);
    el("path", { class: "f-t glass", d: `M${bx - rx},${by} A${rx},${ry} 0 0 0 ${bx + rx},${by} A${rx},${up} 0 0 0 ${bx - rx},${by} Z` }, g);
    // five rows of panels, like the real dome (3, 5, 7, 5, 3 is the story's count)
    for (let k = 1; k <= 4; k++) {
      const f = k / 5, kx = rx * Math.sqrt(1 - f * f), ky = ry * Math.sqrt(1 - f * f), yk = by - f * up;
      el("path", { class: "panel", d: `M${bx - kx},${yk} A${kx},${ky} 0 0 0 ${bx + kx},${yk}` }, g);
    }
    for (const t of [-0.7, -0.35, 0, 0.35, 0.7]) {
      const x0 = bx + rx * Math.sin(t * Math.PI / 2), y0 = by + ry * Math.cos(t * Math.PI / 2);
      el("path", { class: "panel", d: `M${x0},${y0} Q${bx + rx * Math.sin(t * Math.PI / 2) * 0.9},${by - up * 0.9} ${bx},${by - up}` }, g);
    }
    el("ellipse", { class: "shine", cx: bx - rx * 0.35, cy: by - up * 0.62, rx: rx * 0.18, ry: up * 0.12, transform: `rotate(-28 ${bx - rx * 0.35} ${by - up * 0.62})` }, g);
    const [lx, ly] = [bx + rx * leakAt[0], by - up * leakAt[1]];
    el("circle", { class: "leak", cx: lx, cy: ly, r: 5 }, g);
    el("circle", { class: "leak-ring", cx: lx, cy: ly, r: 5 }, g);
    return by - up;
  }

  const SYSTEMS = [
    { n: 1, name: "Hab air", c: [4, 2.2], top: 1.7 },
    { n: 2, name: "Tank farm", c: [11, 2.8], top: 1.4 },
    { n: 3, name: "Airlock", c: [6.6, 2.1], top: 1.2 },
    { n: 4, name: "Greenhouse", c: [3.6, 8.2], top: 2.4 },
    { n: 5, name: "Radio mast", c: [11.7, 8.4], top: 3.6 },
    { n: 6, name: "Supply planner", c: [8.6, 9.6], top: 1.2 },
    { n: 7, name: "Morning check", c: [7.4, 5.6], top: 1.9 },
  ];

  function draw(svg, opts = {}) {
    const online = new Set(opts.online || []);
    svg.setAttribute("viewBox", opts.viewBox || "14 70 720 490");
    svg.classList.add("iso");
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    const grad = el("linearGradient", { id: "iso-cyl", x1: "0", x2: "1", y1: "0", y2: "0" }, defs);
    el("stop", { offset: "0", class: "cyl-a" }, grad);
    el("stop", { offset: "0.55", class: "cyl-b" }, grad);
    el("stop", { offset: "1", class: "cyl-c" }, grad);
    const glow = el("filter", { id: "iso-glow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    el("feGaussianBlur", { stdDeviation: "3.2", result: "b" }, glow);
    const m = el("feMerge", {}, glow);
    el("feMergeNode", { in: "b" }, m);
    el("feMergeNode", { in: "SourceGraphic" }, m);

    // the ground: a slab floating in space, with a tile grid
    const ground = el("g", { class: "ground" }, svg);
    el("polygon", { class: "slab-r", points: pts([[W, 0, -0.8], [W, D, -0.8], [W, D, 0], [W, 0, 0]]) }, ground);
    el("polygon", { class: "slab-l", points: pts([[0, D, -0.8], [W, D, -0.8], [W, D, 0], [0, D, 0]]) }, ground);
    el("polygon", { class: "slab-t", points: pts([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]]) }, ground);
    for (let i = 1; i < W; i++) el("line", { class: "grid", x1: P(i, 0)[0], y1: P(i, 0)[1], x2: P(i, D)[0], y2: P(i, D)[1] }, ground);
    for (let j = 1; j < D; j++) el("line", { class: "grid", x1: P(0, j)[0], y1: P(0, j)[1], x2: P(W, j)[0], y2: P(W, j)[1] }, ground);
    el("polygon", { class: "pad", points: pts([[6.2, 4.4, 0], [8.6, 4.4, 0], [8.6, 6.8, 0], [6.2, 6.8, 0]]) }, ground);

    // conduits: data running from the core to every system, along the grid
    const conduits = el("g", { class: "conduits" }, svg);
    const core = [7.4, 5.6];
    const lines = {};
    for (const s of SYSTEMS) {
      if (s.n === 7) continue;
      const [x, y] = s.c;
      const path = [[core[0], core[1], 0.02], [x, core[1], 0.02], [x, y, 0.02]];
      lines[s.n] = el("polyline", { class: "conduit" + (online.has(s.n) ? " cleared" : ""), "data-iso-cp": s.n, points: pts(path) }, conduits);
    }

    // rocks and crates, for scale
    const deco = el("g", { class: "deco" }, svg);
    if (opts.rocks !== false) {
      for (const [x, y, w, d, h] of [[0.6, 5.2, 0.5, 0.4, 0.3], [1.3, 5.9, 0.3, 0.3, 0.2], [12.8, 5.6, 0.6, 0.5, 0.35], [13.1, 11, 0.4, 0.4, 0.25], [0.7, 11.2, 0.5, 0.4, 0.3], [9.8, 0.4, 0.4, 0.3, 0.2]])
        box(deco, x, y, 0, w, d, h, "rock");
      for (const [x, y] of [[5.2, 4.2], [5.7, 4.2], [5.2, 4.7]]) box(deco, x, y, 0, 0.42, 0.42, 0.42, "crate");
    }

    // the seven systems, back to front so nearer shapes cover farther ones
    const groups = {};
    const order = [...SYSTEMS].sort((a, b) => (a.c[0] + a.c[1]) - (b.c[0] + b.c[1]));
    for (const s of order) {
      const g = el("g", { class: "iso-sys iso-sys-" + s.n + (online.has(s.n) ? " cleared" : ""), "data-iso-cp": s.n, tabindex: "0", role: "button", "aria-label": `${s.n}. ${s.name}` }, svg);
      groups[s.n] = g;
      if (s.n === 1) {                     // the hab: a long module with a row of windows
        box(g, 2, 1.4, 0, 4, 1.6, 1.4);
        for (let i = 0; i < 6; i++) onLeft(g, 3.0, 2.3 + i * 0.6, 2.6 + i * 0.6, 0.55, 0.95, "win");
        onRight(g, 6, 1.7, 2.7, 0.3, 1.1, "screen");
        box(g, 2.6, 1.8, 1.4, 1.1, 0.8, 0.3);
      } else if (s.n === 3) {              // the airlock: a small box with a door
        box(g, 6.1, 1.6, 0, 1.1, 1.1, 1.15);
        onRight(g, 7.2, 1.85, 2.45, 0.05, 0.95, "door");
        onLeft(g, 2.7, 6.3, 7.0, 0.85, 1.0, "win");
      } else if (s.n === 2) {              // the tank farm: eight tanks, two of them low
        const levels = [82, 0, 47, 100, 13, 3, 64, 91];
        const spots = [];
        for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) spots.push([9.6 + col * 0.95, 1.6 + row * 1.25]);
        spots.map((p, i) => [p, levels[i]]).sort((a, b) => (a[0][0] + a[0][1]) - (b[0][0] + b[0][1]))
          .forEach(([[x, y], kg]) => cyl(g, x, y, 0, 0.38, 1.25, kg / 100));
      } else if (s.n === 4) {              // the greenhouse dome, with its one leaking panel
        dome(g, 3.6, 8.2, 2.1, 2.4, [0.32, 0.38]);
      } else if (s.n === 5) {              // the radio mast and its dish
        box(g, 11.1, 7.8, 0, 1.2, 1.2, 0.25);
        box(g, 11.55, 8.25, 0.25, 0.3, 0.3, 3.0);
        const [dx, dy] = P(11.7, 8.4, 2.4);
        el("ellipse", { class: "dish", cx: dx - 16, cy: dy, rx: 15, ry: 8, transform: `rotate(-25 ${dx - 16} ${dy})` }, g);
        const [ax, ay] = P(11.7, 8.4, 3.25);
        el("line", { class: "antenna", x1: ax, y1: ay, x2: ax, y2: ay - 18 }, g);
        el("circle", { class: "beacon", cx: ax, cy: ay - 20, r: 3.2 }, g);
      } else if (s.n === 6) {              // ops: the supply planner's console
        box(g, 7.8, 8.9, 0, 1.7, 1.4, 1.0);
        onLeft(g, 10.3, 8.05, 9.25, 0.35, 0.82, "screen");
        for (let i = 0; i < 4; i++) onLeft(g, 10.3, 8.15 + i * 0.27, 8.3 + i * 0.27, 0.42, 0.42 + 0.12 * (i + 1), "bar");
      } else if (s.n === 7) {              // the core: the base computer itself
        box(g, 6.8, 5.0, 0, 1.2, 1.2, 1.5, "core");
        const [rx, ry] = P(7.4, 5.6, 1.5);
        el("ellipse", { class: "ring", cx: rx, cy: ry, rx: 30, ry: 17 }, g);
        el("ellipse", { class: "ring r2", cx: rx, cy: ry, rx: 30, ry: 17 }, g);
        for (let i = 0; i < 3; i++) onRight(g, 8.0, 5.2, 6.0, 0.25 + i * 0.4, 0.4 + i * 0.4, "win");
      }
      g.addEventListener("click", () => svg.dispatchEvent(new CustomEvent("system", { detail: { n: s.n } })));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); g.dispatchEvent(new Event("click")); } });
    }

    // floating tags above each structure
    const tags = el("g", { class: "tags" }, svg);
    const tagEls = {};
    for (const s of SYSTEMS) {
      const [x, y] = P(s.c[0], s.c[1], s.top);
      const t = el("g", { class: "tag" + (online.has(s.n) ? " cleared" : ""), "data-iso-cp": s.n, transform: `translate(${x.toFixed(1)},${(y - 26).toFixed(1)})` }, tags);
      el("line", { class: "tag-line", x1: 0, y1: 8, x2: 0, y2: 24 }, t);
      el("circle", { class: "tag-dot", cx: 0, cy: 0, r: 9 }, t);
      el("text", { class: "tag-n", x: 0, y: 0.5 }, t).textContent = s.n;
      el("text", { class: "tag-name", x: 14, y: 0.5 }, t).textContent = s.name;
      tagEls[s.n] = t;
    }

    return {
      systems: SYSTEMS,
      set(n, on) {
        groups[n]?.classList.toggle("cleared", on);
        tagEls[n]?.classList.toggle("cleared", on);
        lines[n]?.classList.toggle("cleared", on);
      },
    };
  }

  // The sky behind a .sky element: stars, Phobos and Deimos, a small blue sunset,
  // three ridges of mesas and drifting dust. Decorative only.
  function sky(host) {
    if (!host || host.querySelector(".sky-art")) return;
    const art = document.createElement("div");
    art.className = "sky-art"; art.setAttribute("aria-hidden", "true");
    const add = (cls, parent = art) => { const d = document.createElement("i"); d.className = cls; parent.append(d); return d; };
    const stars = add("stars");
    for (let i = 0; i < 80; i++) {
      const st = add("star", stars);
      st.style.left = Math.random() * 100 + "%"; st.style.top = Math.random() * 55 + "%";
      st.style.opacity = (0.3 + Math.random() * 0.7).toFixed(2); st.style.animationDelay = (Math.random() * 4).toFixed(1) + "s";
      if (Math.random() < 0.15) st.style.width = st.style.height = "3px";
    }
    add("moon phobos"); add("moon deimos"); add("sun");
    const dust = add("dust");
    for (let i = 0; i < 18; i++) {
      const d = add("mote", dust);
      d.style.top = (40 + Math.random() * 55).toFixed(1) + "%";
      d.style.animationDuration = (14 + Math.random() * 18).toFixed(1) + "s"; d.style.animationDelay = (-Math.random() * 30).toFixed(1) + "s";
    }
    art.insertAdjacentHTML("beforeend", '<svg class="mesas" viewBox="0 0 1440 260" preserveAspectRatio="none">' +
      '<path class="far" d="M0,150 L120,140 L170,95 L260,92 L300,135 L520,128 L560,80 L700,76 L740,120 L980,118 L1030,70 L1180,66 L1220,112 L1440,108 L1440,260 L0,260 Z"/>' +
      '<path class="mid" d="M0,200 L220,190 L260,160 L380,158 L420,186 L860,180 L900,150 L1010,148 L1050,176 L1440,170 L1440,260 L0,260 Z"/>' +
      '<path class="near" d="M0,236 C300,222 520,240 760,230 C1000,220 1200,238 1440,226 L1440,260 L0,260 Z"/></svg>');
    host.prepend(art);
  }

  window.KestrelIso = { draw, sky, systems: SYSTEMS };
})();
