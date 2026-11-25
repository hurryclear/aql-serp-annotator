# 0006. Three environments: dev, test and prod

Status: accepted
Date: 2026-10-28, revised 2026-11-25 (added `dev`; `test` is now for pytest only)

## Context

At first the backend had one set of local data (`data/annotator.db`, `data/annotated_serps/`) and one question SERPs file. Trying things out (manual `/docs` calls, smoke scripts) wrote trial data into the same database that real ground-truth annotations would go into, and the only way to protect real data was to remember to override paths by hand.

The first version of this ADR split that into `test` and `prod`, with `test` as the default. In practice the name `test` then covered two different uses:

- **Trying things out by hand**: calling routes in `/docs`, clicking through the UI, running smoke scripts. This is what `test` and `data/test/` were actually used for.
- **Automated tests (pytest)**: these never used the `test` environment. `tests/conftest.py` only redirected the data folder to a temp directory and did not set `APP_ENV`, so pytest ran in whatever environment `.env` named. With `APP_ENV=prod` in `.env`, the tests read the real `question_serps.jsonl` (784 MB) instead of the small test file.

Other annotators will eventually run the app too, packaged as a Docker container. There is no server yet: whoever runs the app keeps its data on their own machine. A hosted server is planned, but later.

A "dev" environment meaning *the author annotating real data locally* was considered and folded into prod: the author's own annotations are real ground truth, so they belong with prod data. The `dev` below means something else: trying things out, with data that may be thrown away.

## Decision

Three environments, chosen by one setting, `APP_ENV`:

| | `dev` (default) | `test` | `prod` |
|---|---|---|---|
| Purpose | trying things out by hand; data is disposable | automated tests only | real annotation, by the author or by users in a container |
| Chosen by | nothing set | `tests/conftest.py`, always | `APP_ENV=prod`, on purpose |
| Local data | `data/dev/` | a new temp folder per pytest run | `data/prod/` |
| Question SERPs | `resources/question_serps_test.jsonl` (small, hand-picked) | `resources/question_serps_test.jsonl` | `resources/question_serps.jsonl` (the real set) |
| AQL | same read-only Elasticsearch + S3 | same | same |

- The code is identical in all three; `config.py` holds the per-environment defaults in one `ENVIRONMENTS` table, applied by a `model_validator(mode="before")` on `Config`.
- **Defaults to `dev`** when `APP_ENV` is not set, so forgetting the switch only ever touches disposable data. Real annotations are only touched on purpose.
- **pytest always runs as `test`.** `conftest.py` sets `APP_ENV=test` and `PERSISTENCE_DATA_PATH` to a temp folder before anything imports `config`. It overwrites any existing value, so a test run gives the same result whatever `.env` or the shell says. Nobody selects `test` by hand; it stays a valid value because `conftest.py` needs it.
- Environment variables beat `.env`. That is what lets `conftest.py` force `test`, and lets a script force any environment for one run.
- The data folder stays overridable with `PERSISTENCE_DATA_PATH`. That is how a container will point the database at a mounted volume.
- On startup the backend logs the active environment, data folder and question file next to uvicorn's own startup lines.

## Consequences

- The original `data/annotator.db` and `data/annotated_serps/` (trial data and one bad `robots.txt` snapshot) were moved under `data/test/`; prod started with an empty database.
- With `dev` added, `data/test/` is no longer used by anything. Whatever is worth keeping moves to `data/dev/`, and the rest can be deleted.
- The author's `.env` sets `APP_ENV=dev` while developing and `APP_ENV=prod` for real annotation. Running the tests does not depend on which one is set.
- A typo such as `APP_ENV=staging` fails at startup with a clear validation error instead of silently using some default.

## Out of scope (deferred)

- **Running the tests automatically**, for example in CI on every push. Today they run only when someone types `uv run pytest`.
- **Docker image** for prod: Dockerfile, mounting `data/prod` as a volume, passing AQL credentials.
- **A hosted server** shared by several annotators, and with it the question of a single source of truth for annotations (one server database vs. merging local databases) and annotator identity (`created_by` is free text today). A **staging** environment (a copy of prod on that server) only becomes useful then.
- Backups of prod data.
