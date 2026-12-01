.PHONY: check test bench build clean-artifacts

PYTHON ?= python3
NODE ?= node

check:
	$(PYTHON) tools/static_check.py
	$(NODE) --check tests/artifacts/static/index.extracted.js
	$(PYTHON) tools/check_content_packs.py
	$(PYTHON) tests/check_costume_assets.py
	$(NODE) --test tests/runtime_unit.test.mjs

test:
	$(NODE) --test tests/runtime_unit.test.mjs

bench:
	$(NODE) tools/bench_runtime.mjs

build:
	$(PYTHON) tools/build_game.py

clean-artifacts:
	rm -rf tests/artifacts/static
