/*
 * Renders the Home page (index.html: up next, compact progress summary,
 * unified 10-chapter curriculum) and Chapter overview pages
 * (sections/<slug>/index.html) from window.CURRICULUM.
 */
(function () {
  const C = window.CURRICULUM;
  const h = window.SWEh;
  const icon = window.SWEicon;
  const store = window.SWEStore;
  const STATES = ["todo", "learning", "confident"];
  const status = store.get("status", {});
  const read = store.get("read", {});
  const drillDone = store.get("drills", {});
  const ROOT = document.body.dataset.root || ".";
  const secNum = (s) => s.num || s.id;
  const badge = (tag) => h("span", { class: "badge " + tag }, tag);
  const chapterHref = (s) => `${ROOT}/sections/${s.slug}/index.html`;
  const pagePath = (s, c) => `sections/${s.slug}/concepts/${c.file}`;
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const bar = (p) => h("div", { class: "bar" }, h("span", { style: `width:${p}%` }));

  function copyButton(label, text) {
    const btn = h("button", { class: "copy-btn", type: "button", title: text }, label);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const finish = () => {
        const orig = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("copied");
        setTimeout(() => { btn.textContent = orig; btn.classList.remove("copied"); }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finish, fallback);
      } else fallback();
      function fallback() {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.append(ta); ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        ta.remove(); finish();
      }
    });
    return btn;
  }

  const testLabel = (ex) => {
    if (!ex.result) return h("span", { class: "test-none" }, "not run");
    const { passed, total } = ex.result;
    return h("span", { class: passed === total ? "test-pass" : "test-fail" }, `${passed}/${total}`);
  };
  const readLabel = (p) => (p >= 90 ? h("span", { class: "test-pass" }, "✓ read") : p > 0 ? h("span", { class: "test-none" }, `${p}% read`) : null);

  function shortTitle(t) {
    return (t.short || t.text.split(/[:;(]/)[0]).trim();
  }

  // Strip redundant prefix when t.text starts with a phrasing matching t.short
  function topicDetail(t) {
    if (!t.short) return "";
    const text = t.text.trim();
    const colon = text.indexOf(":");
    if (colon > 0 && colon < 72) {
      const rest = text.slice(colon + 1).trim();
      if (rest) return rest[0].toUpperCase() + rest.slice(1);
    }
    if (text.toLowerCase() === t.short.toLowerCase()) return "";
    return text;
  }

  const level = { E: "Easy", M: "Medium", H: "Hard" };
  function drillList(t) {
    if (!t.drills || !t.drills.length) return null;
    const sum = h("summary", {});
    const paintSum = () => {
      const done = t.drills.filter(([n]) => drillDone[n]).length;
      sum.textContent = done ? `${done} / ${t.drills.length} timed drills done` : `${t.drills.length} timed drills`;
    };
    paintSum();
    const ol = h("ol", {}, t.drills.map(([name, d]) => {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!drillDone[name];
      const lbl = h("label", { class: "check-row" + (cb.checked ? " checked" : "") },
        cb, h("span", { class: "lvl " + d, title: level[d] }, d), h("span", {}, name));
      cb.addEventListener("change", () => {
        drillDone[name] = cb.checked;
        if (!cb.checked) delete drillDone[name];
        store.set("drills", drillDone);
        lbl.classList.toggle("checked", cb.checked);
        paintSum();
      });
      return h("li", {}, lbl);
    }));
    return h("details", { class: "drills" }, sum, ol);
  }

  function findNextUp() {
    // 1. Resume the last reading page if it's still in progress
    const last = store.get("last", null);
    if (last && last.path) {
      for (const s of C.sections) {
        const c = s.concepts.find((x) => pagePath(s, x) === last.path);
        if (c && c.status !== "outline") {
          const p = read[last.path] || 0;
          if (p > 0 && p < 90 && status[c.topic] !== "confident") {
            const t = s.topics.find((x) => x.id === c.topic);
            return {
              eyebrow: `Continue · Chapter ${secNum(s)}`,
              title: c.title,
              sub: `${s.title} — pick up where you left off.`,
              href: `${ROOT}/${last.path}`,
              pct: p,
              cta: "Resume",
            };
          }
        }
      }
    }
    // 2. Otherwise pick the first unfinished topic in unified chapter order (01 -> 10)
    for (const s of C.sections) {
      for (const t of s.topics) {
        if (status[t.id] === "confident") continue;
        const pages = s.concepts.filter((c) => c.topic === t.id);
        const written = pages.find((c) => c.status !== "outline");
        const exs = s.exercises.filter((e) => e.topics.includes(t.id));
        if (written) {
          const path = pagePath(s, written);
          const p = read[path] || 0;
          const exNote = exs.length ? ` · ${exs.length} ${exs.length === 1 ? "exercise" : "exercises"}` : "";
          return {
            eyebrow: `Up next · Chapter ${secNum(s)}`,
            title: written.title,
            sub: `${s.title}${exNote}`,
            href: `${ROOT}/${path}`,
            pct: p,
            cta: p > 0 ? "Resume" : "Start",
          };
        }
        const outline = pages[0];
        return {
          eyebrow: `Up next · Chapter ${secNum(s)}`,
          title: shortTitle(t),
          sub: outline ? `${s.title} · Outline ready` : `${s.title} · Interactive teach & exercises`,
          href: outline ? `${ROOT}/${pagePath(s, outline)}` : `${chapterHref(s)}#t-${t.id}`,
          pct: null,
          cta: "Open",
        };
      }
    }
    return {
      eyebrow: "Curriculum complete",
      title: "All chapters marked confident",
      sub: "Review any chapter or keep the Python cheatsheet open for timed drills.",
      href: `${ROOT}/python-cheatsheet.html`,
      pct: 100,
      cta: "Cheatsheet",
    };
  }

  function sectionMetaText(s) {
    const written = s.concepts.filter((c) => c.status !== "outline").length;
    const outlines = s.concepts.filter((c) => c.status === "outline").length;
    const ex = s.exercises.length;
    const parts = [];
    if (written) parts.push(`${written} ${written === 1 ? "reading" : "readings"}`);
    else if (outlines) parts.push(`${outlines} ${outlines === 1 ? "outline" : "outlines"}`);
    if (ex) parts.push(`${ex} ${ex === 1 ? "exercise" : "exercises"}`);
    if (!parts.length) parts.push(`${s.topics.length} ${s.id === "07" ? "cases" : "topics"}`);
    return parts.join(" · ");
  }

  function renderHome(root) {
    const allWritten = C.sections.flatMap((s) => s.concepts.filter((c) => c.status !== "outline").map((c) => ({ s, c, path: pagePath(s, c) })));
    const allTopics = C.sections.flatMap((s) => s.topics);
    const exercises = C.sections.reduce((n, s) => n + s.exercises.length, 0);
    const confident = allTopics.filter((t) => status[t.id] === "confident").length;
    const pagesRead = allWritten.filter((p) => (read[p.path] || 0) >= 90).length;
    const overallPct = pct(confident, allTopics.length);

    // Top 2-column strip: Up next + compact Progress card
    const next = findNextUp();
    const nextCard = h("a", { class: "continue", href: next.href },
      h("div", {},
        h("div", { class: "k" }, next.eyebrow),
        h("div", { class: "t" }, next.title),
        h("div", { class: "s" }, next.sub)),
      h("div", { class: "go" },
        next.pct !== null ? [bar(next.pct), h("span", { class: "pct" }, `${next.pct}%`)] : h("span", { class: "spacer" }),
        h("span", { class: "cta" }, next.cta, icon("arrow"))));

    const progressCard = h("div", { class: "progress-card" },
      h("div", { class: "pc-head" },
        h("span", { class: "pc-label" }, "Overall progress"),
        h("span", { class: "pc-pct" }, `${overallPct}%`)),
      h("div", { class: "pc-val" }, String(confident), h("small", {}, ` / ${allTopics.length} topics confident`)),
      bar(overallPct),
      h("div", { class: "pc-meta" },
        h("span", {}, h("b", {}, `${pagesRead}/${allWritten.length}`), " readings"),
        h("span", { class: "sep" }, "·"),
        h("span", {}, h("b", {}, String(exercises)), " exercises"),
        h("span", { class: "sep" }, "·"),
        h("span", {}, h("b", {}, String(C.sections.length)), " chapters")),
      h("a", { class: "pc-link", href: `${ROOT}/python-cheatsheet.html` },
        icon("hash"), h("span", {}, "Python cheatsheet"), icon("arrow")));

    root.append(h("div", { class: "home-top" }, nextCard, progressCard));

    // Unified Chapters section with minimal phase filter
    const PHASES = [
      { key: "all", label: "All", heading: "" },
      { key: "Foundations", label: "Foundations", heading: "Part I · Foundations & Coding" },
      { key: "Systems", label: "Systems", heading: "Part II · Architecture & Scale" },
      { key: "Interviews", label: "Interviews", heading: "Part III · Interviews & Leadership" },
    ];
    let activePhase = store.get("phaseFilter", "all");
    if (!PHASES.some((p) => p.key === activePhase)) activePhase = "all";

    const filters = h("div", { class: "filters", role: "group", "aria-label": "Filter chapters" });
    const listWrap = h("div", { class: "parts-wrap" });

    function chapterCard(s) {
      const done = s.topics.filter((t) => status[t.id] === "confident").length;
      const written = s.concepts.filter((c) => c.status !== "outline").length;
      return h("a", { class: "card", href: chapterHref(s) },
        h("div", { class: "top" },
          h("span", { class: "num" }, secNum(s)),
          h("span", { class: "pill" + (written ? "" : " soon") }, sectionMetaText(s))),
        h("h3", {}, s.title),
        s.summary ? h("p", { class: "card-desc" }, s.summary) : null,
        h("div", { class: "foot" },
          h("div", { class: "row" }, h("span", {}, "Confident"), h("span", {}, `${done} / ${s.topics.length}`)),
          bar(pct(done, s.topics.length))));
    }

    function paintChapters() {
      filters.replaceChildren(...PHASES.map((p) => h("button", {
        class: "btn",
        type: "button",
        "aria-pressed": String(activePhase === p.key),
        onclick: () => { activePhase = p.key; store.set("phaseFilter", p.key); paintChapters(); },
      }, p.label)));

      listWrap.replaceChildren();
      const groups = activePhase === "all"
        ? PHASES.slice(1)
        : PHASES.filter((p) => p.key === activePhase);

      for (const g of groups) {
        const secs = C.sections.filter((s) => (s.phase || "Foundations") === g.key);
        if (!secs.length) continue;
        const grid = h("div", { class: "chapters-grid" }, secs.map(chapterCard));
        listWrap.append(h("section", { class: "part-group" },
          activePhase === "all" ? h("div", { class: "part-label" }, g.heading) : null,
          grid));
      }
    }
    paintChapters();

    root.append(
      h("div", { class: "section-head" }, h("h2", { id: "chapters" }, "Chapters"), filters),
      listWrap,
      h("p", { class: "home-foot" },
        "Press ", h("kbd", {}, "/"), " to jump anywhere · ",
        h("kbd", {}, "a"), " for appearance · ",
        h("kbd", {}, "?"), " for shortcuts."));
  }

  function renderChapter(root, id) {
    const sIdx = C.sections.findIndex((x) => x.id === id);
    const s = C.sections[sIdx];
    const num = secNum(s);
    document.title = `${num} · ${s.title}`;
    const done = s.topics.filter((t) => status[t.id] === "confident").length;
    const doneEl = h("b", {}, String(done));
    const barEl = bar(pct(done, s.topics.length));
    const writtenCh = s.concepts.filter((c) => c.status !== "outline").length;
    const outlineCh = s.concepts.filter((c) => c.status === "outline").length;

    root.append(h("header", { class: "ch-head" },
      h("div", { class: "eyebrow" }, `Chapter ${num}${s.phase ? " · " + s.phase : ""}`),
      h("h1", {}, s.title),
      s.summary ? h("p", { class: "lede" }, s.summary) : null,
      h("div", { class: "stats-line" },
        writtenCh ? h("span", {}, h("b", {}, String(writtenCh)), writtenCh === 1 ? " reading" : " readings") : null,
        outlineCh ? h("span", {}, h("b", {}, String(outlineCh)), outlineCh === 1 ? " outline" : " outlines") : null,
        s.exercises.length ? h("span", {}, h("b", {}, String(s.exercises.length)), s.exercises.length === 1 ? " exercise" : " exercises") : null,
        h("span", {}, doneEl, ` / ${s.topics.length} confident`)),
      barEl));

    s.notes.forEach((n) => root.append(h("div", { class: "callout" }, n)));

    const tags = [...new Set(s.topics.map((t) => t.tag))];
    let filter = store.get("filter:" + id, "all");
    if (filter !== "all" && !tags.includes(filter)) filter = "all";
    const list = h("ul", { class: "topics" });
    const filters = h("div", { class: "filters", role: "group", "aria-label": "Filter by priority" });
    const recount = () => {
      const n = s.topics.filter((t) => status[t.id] === "confident").length;
      doneEl.textContent = String(n);
      barEl.firstChild.style.width = pct(n, s.topics.length) + "%";
    };

    const row = (t, idx) => {
      const st = status[t.id] || "todo";
      const btn = h("button", { class: "status", "data-s": st, type: "button", title: "Click to cycle: todo → learning → confident" }, st);
      btn.addEventListener("click", () => {
        const next = STATES[(STATES.indexOf(btn.dataset.s) + 1) % 3];
        status[t.id] = next; store.set("status", status); btn.dataset.s = next; btn.textContent = next; recount();
      });
      const pages = s.concepts.filter((c) => c.topic === t.id);
      const exs = s.exercises.filter((e) => e.topics.includes(t.id));
      const primaryPage = pages[0] || null;
      const titleText = shortTitle(t);
      const detail = topicDetail(t);

      const titleNode = primaryPage
        ? h("a", { class: "topic-title", href: "concepts/" + primaryPage.file }, titleText)
        : h("span", { class: "topic-title" }, titleText);

      const statusMeta = primaryPage
        ? (primaryPage.status === "outline"
            ? h("span", { class: "kind k-outline" }, "Outline")
            : readLabel(read[pagePath(s, primaryPage)] || 0))
        : null;

      const links = [];
      if (pages.length > 1) {
        pages.forEach((c) => links.push(h("span", {}, icon(c.status === "outline" ? "dot" : "book"),
          h("a", { href: "concepts/" + c.file }, c.title),
          c.status === "outline" ? h("span", { class: "kind k-outline" }, "Outline") : readLabel(read[pagePath(s, c)] || 0))));
      }
      exs.forEach((e) => links.push(h("a", { class: "ex-chip", href: "#exercises", title: e.title }, icon("flask"), h("code", {}, e.file), testLabel(e))));
      if (!pages.some((c) => c.status !== "outline")) {
        const lower = /^[A-Z][a-z]/.test(titleText) ? titleText[0].toLowerCase() + titleText.slice(1) : titleText;
        links.push(copyButton("Copy teach prompt", `teach me ${lower}`));
      }

      return h("li", { class: "topic", id: "t-" + t.id },
        btn,
        h("div", { class: "topic-body" },
          h("div", { class: "head" },
            h("span", { class: "id" }, `${idx + 1}.`),
            titleNode,
            badge(t.tag),
            statusMeta),
          detail ? h("p", { class: "topic-desc" }, detail) : null,
          links.length ? h("div", { class: "links" }, links) : null,
          t.drills ? h("div", { class: "links" }, drillList(t)) : null));
    };

    const draw = () => {
      if (tags.length > 1) {
        filters.replaceChildren(...["all", ...tags].map((t) => h("button", {
          class: "btn", type: "button", "aria-pressed": String(filter === t),
          onclick: () => { filter = t; store.set("filter:" + id, t); draw(); },
        }, t === "all" ? "All" : t)));
      }
      list.replaceChildren(...s.topics.filter((t) => filter === "all" || t.tag === filter).map((t, i) => row(t, i)));
    };
    draw();
    root.append(h("div", { class: "section-head" }, h("h2", { id: "topics" }, "Topics"), tags.length > 1 ? filters : null), list);

    if (s.exercises.length) {
      root.append(
        h("div", { class: "section-head" }, h("h2", { id: "exercises" }, "Exercises"), h("span", { class: "aside-note" }, `${s.exercises.length} stubs with tests`)),
        h("p", { class: "muted" }, "Stubs raise NotImplementedError until you implement them. From the repo root:"),
        h("pre", { class: "plain" }, h("code", {}, `python3 -m pytest sections/${s.slug}/exercises   # whole chapter\nmake one K=${s.exercises[0].module.padEnd(28)} # one exercise\nmake progress                                   # run all + update badges`)),
        h("div", { class: "table-wrap" }, h("table", {},
          h("thead", {}, h("tr", {}, h("th", {}, "Module"), h("th", {}, "Exercise"), h("th", {}, "Status"), h("th", {}, "Run"))),
          h("tbody", {}, s.exercises.map((e) => h("tr", {},
            h("td", {}, h("a", { href: `exercises/${e.file}` }, h("code", {}, e.file))),
            h("td", {}, e.title),
            h("td", {}, testLabel(e)),
            h("td", {}, copyButton("Copy pytest", `python3 -m pytest -k ${e.module}`))))))));
    }

    // Chapter-to-chapter navigation at the bottom
    const prevSec = sIdx > 0 ? C.sections[sIdx - 1] : null;
    const nextSec = sIdx + 1 < C.sections.length ? C.sections[sIdx + 1] : null;
    root.append(h("nav", { class: "chapter-nav" },
      prevSec ? h("a", { href: chapterHref(prevSec) }, h("small", {}, `← Chapter ${secNum(prevSec)}`), prevSec.title)
        : h("a", { href: `${ROOT}/index.html` }, h("small", {}, "← Back to"), "Home"),
      nextSec ? h("a", { class: "next", href: chapterHref(nextSec) }, h("small", {}, `Chapter ${secNum(nextSec)} →`), nextSec.title)
        : h("a", { class: "next", href: `${ROOT}/index.html` }, h("small", {}, "All chapters →"), "Home")));
  }

  const root = document.getElementById("app");
  const sec = document.body.dataset.section;
  if (sec) renderChapter(root, sec); else renderHome(root);
  document.addEventListener("DOMContentLoaded", () => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); });
})();
