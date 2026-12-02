/*
 * Book chapter behavior (pages with <main class="content book">).
 *
 *  - Reading progress bar under the top bar.
 *  - Quick checks (.check): click an option. Right answers show the .fb.right
 *    note; wrong answers show .fb.wrong, a simpler re-explanation, and let you
 *    try again. Your FIRST answer to each check is remembered.
 *  - #review at the end of the chapter: your score, plus links back to the
 *    sections where you missed a check, so you re-read only what didn't stick.
 *
 *  - Predict checks (.predict): type the answer before you see it. Same
 *    feedback and scoring as a quick check, but you produce the answer instead
 *    of recognising it:
 *      <div class="predict" id="predict-step" data-answer="7, 4, 1">
 *        <p class="q">What does this print?</p> <pre><code>...</code></pre>
 *        <div class="fb right">...</div> <div class="fb wrong">...</div>
 *      </div>
 *    data-answer may list alternatives split by "|". Spacing, quotes, brackets
 *    and letter case are ignored when comparing.
 *  - Episodes: the page's episode is named by <body data-episode="s1e01">. Its
 *    checkpoints come from assets/story.js and their state from
 *    assets/progress.js, which tools/play.py rewrites as tests pass; the page
 *    repaints by itself a few seconds later (window.SWEProgress in shell.js).
 *      .checkpoint[data-cp="2"]   a "your move" block: gets the checkpoint's
 *                                 title and turns green when it passes
 *      [data-cp-light="2"]        anything that should light up (class
 *                                 "cleared") when checkpoint 2 passes, such as
 *                                 a tile on the status board; a child
 *                                 .sys-state reads "online"
 *      [data-cp-count]            "3 of 7 online"
 *      [data-cp-ring]             an svg.ring-meter: its arc and "3/7"
 *      .sky                       gets the sky drawn behind it (assets/iso.js)
 *      svg[data-iso]              the base, drawn by assets/iso.js; each
 *                                 structure lights up with its checkpoint, and
 *                                 a click scrolls to the scene that builds it
 *
 * Markup for a check:
 *   <div class="check" id="check-growth">
 *     <p class="q">Question?</p>
 *     <div class="opts"><button data-correct>Right</button><button>Wrong</button></div>
 *     <div class="fb right">Why it's right.</div>
 *     <div class="fb wrong">Another way to think about it.</div>
 *   </div>
 */
(function () {
  const store = window.SWEStore;
  const key = "book:" + location.pathname.split("/").slice(-3).join("/");
  const results = store.get(key, {});

  function sectionOf(el) {
    let n = el;
    while (n && n.previousElementSibling !== undefined) {
      let p = n.previousElementSibling;
      while (p) { if (p.tagName === "H2") return p; p = p.previousElementSibling; }
      n = n.parentElement;
      if (!n || n.tagName === "MAIN") break;
    }
    return null;
  }

  function wire(check) {
    const label = document.createElement("div");
    label.className = "check-label"; label.textContent = "Quick check";
    check.prepend(label);
    const right = check.querySelector(".fb.right"), wrong = check.querySelector(".fb.wrong");
    check.querySelectorAll(".opts button").forEach((b) => b.addEventListener("click", () => {
      const ok = b.hasAttribute("data-correct");
      if (!(check.id in results)) { results[check.id] = ok; store.set(key, results); renderReview(); }
      b.classList.add(ok ? "picked-right" : "picked-wrong");
      if (ok) { right?.classList.add("show"); wrong?.classList.remove("show"); check.classList.add("done-right"); }
      else { wrong?.classList.add("show"); }
    }));
  }

  const norm = (v) => String(v).toLowerCase().replace(/["'`\[\]()]/g, "").trim().replace(/[\s,]+/g, ",").replace(/^,|,$/g, "");

  function wirePredict(box) {
    const h = window.SWEh;
    const right = box.querySelector(".fb.right"), wrong = box.querySelector(".fb.wrong");
    const answers = (box.dataset.answer || "").split("|").map(norm);
    const input = h("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Your prediction", placeholder: "type what you expect, then Enter" });
    const btn = h("button", { class: "btn", type: "submit" }, "Check");
    const form = h("form", { class: "predict-row" }, input, btn);
    box.prepend(h("div", { class: "check-label" }, "Predict first"));
    (right || wrong || box.lastElementChild).before(form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!norm(input.value)) return;
      const ok = answers.includes(norm(input.value));
      if (!(box.id in results)) { results[box.id] = ok; store.set(key, results); renderReview(); }
      input.classList.toggle("picked-right", ok); input.classList.toggle("picked-wrong", !ok);
      right?.classList.toggle("show", ok); wrong?.classList.toggle("show", !ok);
      box.classList.toggle("done-right", ok);
    });
  }

  // ---- Episode state: which checkpoints are green ----
  const episode = () => ((window.STORY || {}).episodes || []).find((e) => e.id === document.body.dataset.episode) || null;
  const cleared = (i) => {
    const c = (((window.PROGRESS || {})[document.body.dataset.episode] || {}).checkpoints || [])[i];
    return !!c && c.total > 0 && c.passed === c.total;
  };

  function paintEpisode() {
    const h = window.SWEh, ep = episode(), cps = ep ? ep.checkpoints : [];
    document.querySelectorAll(".checkpoint[data-cp]").forEach((box) => {
      const i = Number(box.dataset.cp) - 1, ok = cleared(i);
      const kind = (cps[i] && cps[i].kind) || "build";
      let label = box.querySelector(":scope > .check-label");
      if (!label) {
        label = h("div", { class: "check-label" }, `Checkpoint ${i + 1}`, cps[i] ? ` · ${cps[i].title}` : "", h("span", { class: "cp-state" }));
        box.prepend(label);
      }
      box.classList.toggle("cleared", ok);
      label.querySelector(".cp-state").textContent = ok ? "✔ online" : (kind !== "build" ? `${kind} · your move` : "your move");
    });
    document.querySelectorAll("[data-cp-light]").forEach((el) => {
      const ok = cleared(Number(el.dataset.cpLight) - 1);
      el.classList.toggle("cleared", ok);
      const st = el.querySelector(".sys-state");
      if (st) st.textContent = ok ? "online" : "offline";
    });
    document.querySelectorAll("[data-iso-cp]").forEach((el) => el.classList.toggle("cleared", cleared(Number(el.dataset.isoCp) - 1)));
    const n = cps.filter((_, i) => cleared(i)).length;
    document.querySelectorAll("[data-cp-ring]").forEach((svg) => {
      const fg = svg.querySelector(".fg"), txt = svg.querySelector("text"), len = 2 * Math.PI * 22;
      if (fg) { fg.style.strokeDasharray = len; fg.style.strokeDashoffset = len * (1 - (cps.length ? n / cps.length : 0)); }
      if (txt) txt.textContent = `${n}/${cps.length}`;
    });
    document.querySelectorAll("[data-cp-count]").forEach((el) => {
      el.textContent = n === cps.length && n ? `All ${n} online.` : `${n} of ${cps.length} online. Tiles turn green by themselves as your tests pass.`;
    });
  }

  function renderReview() {
    const host = document.getElementById("review");
    if (!host) return;
    const checks = [...document.querySelectorAll(".check, .predict")];
    const answered = checks.filter((c) => c.id in results);
    const missed = answered.filter((c) => !results[c.id]);
    const h = window.SWEh;
    host.replaceChildren();
    host.append(h("h4", {}, "Your predictions and checks"));
    if (!answered.length) { host.append(h("p", { class: "muted" }, "You haven't answered any quick checks yet. They're scattered through the episode; your first answer to each one is counted here.")); return; }
    host.append(h("p", {}, `First-try score: ${answered.length - missed.length} / ${answered.length} answered (${checks.length} in the episode).`));
    if (missed.length) {
      const secs = [...new Set(missed.map((c) => sectionOf(c)).filter(Boolean))];
      host.append(h("p", {}, "Worth another look:"),
        h("ul", {}, secs.map((s) => h("li", {}, h("a", { href: "#" + s.id }, s.textContent)))));
    } else if (answered.length === checks.length) {
      host.append(h("p", {}, "Every check right on the first try."));
    }
    host.append(h("button", { class: "btn", onclick: () => { for (const k in results) delete results[k]; store.set(key, results); location.reload(); } }, "Reset my answers"));
  }

  function progressBar() {
    const bar = document.createElement("div");
    bar.className = "reading-bar";
    document.body.append(bar);
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? (100 * scrollY) / max : 0) + "%";
    };
    addEventListener("scroll", update, { passive: true }); update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".check").forEach(wire);
    document.querySelectorAll(".predict").forEach(wirePredict);
    if (window.KestrelIso) {
      document.querySelectorAll(".sky").forEach((el) => window.KestrelIso.sky(el));
      document.querySelectorAll("svg[data-iso]").forEach((svg) => {
        window.KestrelIso.draw(svg, { online: [] });
        svg.addEventListener("system", (e) => document.getElementById("s" + e.detail.n)?.scrollIntoView({ behavior: "smooth" }));
      });
    }
    paintEpisode();
    if (window.SWEProgress) window.SWEProgress.watch(paintEpisode);
    // Restore earlier answers as a light hint (doesn't reveal which option was right).
    renderReview();
    progressBar();
  });
})();
