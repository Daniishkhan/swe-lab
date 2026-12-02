/*
 * The home page: the sky with the base on it (lit by your progress), where you
 * are in the story, the seasons, the incident log, and the story-free rounds
 * that gate each season.
 * Reads window.STORY (assets/story.js) and window.PROGRESS (assets/progress.js)
 * through window.SWEStory, and repaints when progress changes.
 */
(function () {
  const h = window.SWEh, S = window.SWEStory, icon = window.SWEicon;
  const app = document.getElementById("app");
  if (!app || !S) return;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const bar = (p) => h("div", { class: "bar" }, h("span", { style: `width:${p}%` }));
  const byId = Object.fromEntries(S.episodes.map((e) => [e.id, e]));

  // The base in the sky. Its structures are numbered like Season 1's first
  // episode; as the story builds more of the base, iso.js grows with it.
  const baseEp = S.episodes[0];
  const svg = document.getElementById("home-base");
  const base = svg && window.KestrelIso ? window.KestrelIso.draw(svg, { online: [] }) : null;
  if (window.KestrelIso) document.querySelectorAll(".sky").forEach((el) => window.KestrelIso.sky(el));
  if (svg && baseEp) svg.addEventListener("system", (e) => { location.href = `${baseEp.file}#s${e.detail.n}`; });
  const ring = (n, total) => {   // SVG needs its own namespace, so build it from markup
    const len = 2 * Math.PI * 22, wrap = document.createElement("span");
    wrap.innerHTML = `<svg class="ring-meter" viewBox="0 0 52 52" aria-hidden="true"><circle class="bgc" cx="26" cy="26" r="22"/>` +
      `<circle class="fg" cx="26" cy="26" r="22" style="stroke-dasharray:${len};stroke-dashoffset:${len * (1 - (total ? n / total : 0))}"/>` +
      `<text x="26" y="27">${n}/${total}</text></svg>`;
    return wrap.firstChild;
  };

  function render() {
    const eps = S.episodes, next = S.next();
    const finished = eps.filter((e) => S.done(e)).length;
    const online = eps.reduce((n, e) => n + S.online(e), 0), systems = eps.reduce((n, e) => n + e.checkpoints.length, 0);
    const met = (window.STORY.concepts || []).filter((c) => byId[c.episode] && S.cleared(byId[c.episode], c.cp - 1));
    const allIdeas = S.seasons.reduce((n, s) => n + s.concepts, 0);
    const incidents = [], locked = [];
    for (const ep of eps) ep.checkpoints.forEach((cp, i) => (cp.incidents || []).forEach((inc) => (S.cleared(ep, i) ? incidents : locked).push({ inc, ep, cp })));

    // ---- The sky: light the base, and say where to go next
    if (base && baseEp) window.KestrelIso.systems.forEach((sys) => base.set(sys.n, S.cleared(baseEp, sys.n - 1)));
    const cta = document.getElementById("hero-cta");
    if (cta) {
      const ep = next || eps[eps.length - 1];
      cta.replaceChildren(ep ? h("div", { class: "hero-cta" },
        h("a", { class: "btn-sun", href: ep.file }, next ? (S.online(ep) ? "Continue " : "Start ") + S.label(ep) : "Read " + S.label(ep), h("span", {}, " · " + ep.title)),
        h("div", { class: "sky-count" }, ring(S.online(ep), ep.checkpoints.length), h("div", {}, h("b", {}, "Systems online"), "Keep ", h("code", {}, "make play"), " running beside the page"))) : null);
    }

    // ---- Where you are
    const cont = next
      ? h("a", { class: "continue", href: next.file },
          h("div", {},
            h("div", { class: "k" }, `${S.online(next) ? "Continue" : "Start"} · Season ${S.season(next.season).no} · Episode ${next.no}`),
            h("div", { class: "t" }, next.title),
            h("div", { class: "s" }, `${S.online(next)} of ${next.checkpoints.length} systems online. Keep `, h("code", {}, "make play"), " running in a terminal beside the page.")),
          h("div", { class: "go" }, bar(pct(S.online(next), next.checkpoints.length)), h("span", { class: "cta" }, "Open the episode", icon("arrow"))))
      : h("div", { class: "continue" },
          h("div", {},
            h("div", { class: "k" }, "You are caught up"),
            h("div", { class: "t" }, "The next episode has not been written yet"),
            h("div", { class: "s" }, "Episodes are written one ahead, using how the last one went. Ask Claude: ", h("q", {}, "write the next episode"), ".")));
    const stat = (v, of, label) => h("div", { class: "stat" }, h("div", { class: "v" }, String(v), of != null ? h("small", {}, ` / ${of}`) : null), h("div", { class: "l" }, label));
    const top = h("div", { class: "home-top" },
      h("div", { class: "stats" },
        stat(finished, eps.length, "episodes finished"), stat(online, systems, "systems online"),
        stat(met.length, allIdeas, "ideas met on the map"), stat(incidents.length, null, "incidents on file")));

    // ---- The seasons
    const focus = next ? next.season : eps.length ? eps[eps.length - 1].season : S.seasons[0].id;
    const seasons = h("div", { class: "grid seasons" }, S.seasons.map((s) => {
      const mine = S.inSeason(s.id);
      const metHere = met.filter((c) => byId[c.episode].season === s.id).length;
      return h("div", { class: "card season" + (mine.length ? "" : " dim") + (s.id === focus ? " cur" : ""), id: "season-" + s.id },
        h("div", { class: "season-art", style: `background:var(--art-${s.id})` }),
        h("div", { class: "top" }, h("span", { class: "num" }, `Season ${s.no} · Sols ${s.sols}`), h("span", { class: "pill" + (mine.length ? "" : " soon") }, s.language)),
        h("h3", {}, s.title),
        h("p", {}, s.world),
        h("p", { class: "forces" }, s.forces),
        h("div", { class: "eps" }, mine.length
          ? mine.map((ep) => h("a", { href: ep.file }, h("span", { class: "dot" + (S.done(ep) ? " done" : S.online(ep) ? " some" : "") }), h("span", {}, `E${ep.no} · ${ep.title}`),
              h("span", { class: "count" }, `${S.online(ep)}/${ep.checkpoints.length}`)))
          : h("span", { class: "none" }, s.id === focus ? "The first episode of this season is next." : "Not written yet.")),
        h("div", { class: "foot" }, h("div", { class: "row" }, h("span", {}, "Ideas met"), h("span", {}, `${metHere} / ${s.concepts}`)), bar(pct(metHere, s.concepts))));
    }));

    // ---- The incident log
    const log = h("div", { class: "grid incidents" },
      incidents.map(({ inc, ep, cp }) => h("a", { class: "fieldnote", href: ep.file + (cp.anchor || "") },
        h("div", { class: "n" }, `${S.label(ep)} · ${cp.title}`),
        h("h3", {}, inc.name), h("p", {}, inc.rule))),
      locked.length || !incidents.length ? h("div", { class: "fieldnote sealed" },
        h("div", { class: "n" }, "Sealed"),
        h("h3", {}, locked.length ? `${locked.length} more on file` : "Nothing on file yet"),
        h("p", {}, "A note is pinned here when you bring the system it happened to back online.")) : null);

    // ---- Without the story (Parallel L6 Weekly Track + current season gate)
    const season = S.season(focus);
    const parallel = (window.STORY.parallel_track || []).map((p) => h("div", { class: "card gate" },
      h("div", { class: "top" }, h("span", { class: "num" }, `Parallel L6 Track · ${p.cadence}`)),
      h("h3", {}, p.title), h("p", {}, p.bar),
      h("p", { class: "forces" }, "Ask Claude: ", h("q", {}, p.ask))));
    const gates = h("div", { class: "grid gates" },
      ...parallel,
      ...(season.gates || []).map((g) => h("div", { class: "card gate" },
        h("div", { class: "top" }, h("span", { class: "num" }, `Season ${season.no} gate`)),
        h("h3", {}, g.title), h("p", {}, g.bar),
        h("p", { class: "forces" }, "Ask Claude: ", h("q", {}, g.ask)))));

    app.replaceChildren(top,
      h("div", { class: "section-head" }, h("h2", {}, "The story"), h("span", { class: "aside-note" }, "The colony grows as the problems grow. Episodes are written one ahead.")),
      seasons,
      h("div", { class: "section-head" }, h("h2", {}, "Incident log"), h("span", { class: "aside-note" }, "One named incident per rule: your edge-case checklist.")),
      log,
      h("div", { class: "section-head", id: "without-the-story" }, h("h2", {}, "Without the story · Parallel L6 Track"), h("span", { class: "aside-note" }, "Active from Week 1 alongside Mars: L6 design & real-career Staff stories never wait for Season 6.")),
      gates,
      h("p", { class: "home-foot" }, "Every episode ends with a truly bare round in the ", h("a", { href: "practice.html" }, "practice hub"),
        ": blank editor, L6 phase timers, mock log, and real-career Staff STAR matrix."));
  }

  render();
  window.SWEProgress.watch(render);
})();
