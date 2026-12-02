# Kestrel: the commands you need, all run from the repo root.
PY ?= python3
PORT ?= 8000

.PHONY: help play hint status report test build run serve open practice

help:
	@echo "make play          play the episode you are on: re-runs your tests every time you save"
	@echo "make play K=s1e01  play a particular episode"
	@echo "make hint          one more hint for the checkpoint you are on"
	@echo "make status        every episode and how far you are"
	@echo "make report        time, runs and hints per checkpoint"
	@echo "make test          run every test in kestrel/ with plain go test"
	@echo "make build         regenerate assets/story.js and check the story hangs together"
	@echo "make run           serve the site at http://localhost:$(PORT) (alias: make serve)"
	@echo "make open          open index.html directly in your default browser (no server)"
	@echo "make practice      open the practice hub directly in your default browser"

play:
	@$(PY) tools/play.py $(K)

hint:
	@$(PY) tools/play.py $(K) --hint

status:
	@$(PY) tools/play.py --status

report:
	@$(PY) tools/play.py --report

test:
	cd kestrel && go test ./...

build:
	@$(PY) tools/build.py

run: serve

serve:
	@echo "Serving Kestrel (Ctrl+C to stop):"
	@echo "  Home:         http://localhost:$(PORT)/"
	@echo "  Practice hub: http://localhost:$(PORT)/practice.html"
	@$(PY) -m http.server $(PORT)

open:
	open index.html

practice:
	open practice.html
