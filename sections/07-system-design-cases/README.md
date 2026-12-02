# §07 System Design Case Studies

> Practice each as a 45-minute exercise: requirements, estimates, API, data model, high-level design, deep dive, bottlenecks, trade-offs, SLOs and rollout.

Open `index.html` in this folder for the interactive chapter view (status tracking, links to concept pages and exercises).

## Topics

- [ ] `07.01` **[Classic]** URL shortener; pastebin
- [ ] `07.02` **[Classic]** Rate limiter (single node, then distributed)
- [ ] `07.03` **[Consumer]** News feed / timeline (fan-out on write vs read)
- [ ] `07.04` **[Classic]** Chat and messaging (1:1, group, presence, delivery receipts)
- [ ] `07.05` **[Consumer]** Notification system (multi-channel, dedup, preferences)
- [ ] `07.06` **[Classic]** Typeahead / autocomplete
- [ ] `07.07` **[Classic]** Web crawler
- [ ] `07.08` **[Classic]** Distributed key-value store
- [ ] `07.10` **[Classic]** Job scheduler / distributed cron / task queue
- [ ] `07.12` **[Google]** File sync and storage (Google Drive / Dropbox-style)
- [ ] `07.13` **[Google]** Geospatial proximity and ride matching (S2, quadtree, geohash)
- [ ] `07.14` **[Classic]** Payment system and ledger (idempotency, reconciliation, double-entry)
- [ ] `07.15` **[Consumer]** Ticketing / inventory with contention (flash sale)
- [ ] `07.16` **[Google]** Collaborative editor (Google Docs — OT vs CRDT)
- [ ] `07.17` **[Classic]** Metrics, monitoring, and alerting pipeline
- [ ] `07.18` **[Google]** Log aggregation and distributed search
- [ ] `07.19` **[Classic]** Ad click aggregation; real-time top-k / leaderboard
- [ ] `07.20` **[Consumer]** Video streaming: ingest, transcoding pipeline, adaptive bitrate, CDN placement

## Layout

```
07-system-design-cases/
├── index.html     chapter page (rendered from assets/curriculum.js)
├── concepts/      0 HTML concept page(s) (python3 tools/new.py concept <topic-id> <slug> "Title")
├── cases/         45-minute design write-ups (python3 tools/new.py case "Title")
└── notes.md       your own scratch notes
```
