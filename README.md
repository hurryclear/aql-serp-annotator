# AQL SERP Annotator

## Frontend

```zsh
cd frontend
npm install # for first time
npm run dev
```
Runs on <http://localhost:5173> (set in `vite.config.ts`; it stops if the port is taken). It calls the backend at `http://localhost:8000` unless `VITE_API_URL` in `frontend/.env` says otherwise (see `frontend/.env.example`).

## Database: SQLite, SQLAlchemy

- Tradeoff: it handles only one write at a time.

## Backend

```zsh
cd backend
cp .env.example .env
uv run uvicorn main:app --reload
```

Runs on <http://localhost:8000>; add `--port 8001` to change it, and set `VITE_API_URL` in the frontend to match. If the frontend runs somewhere other than `localhost:5173`, add its address to `CORS_ORIGINS` in `backend/.env`.

### Environments: test and prod

`APP_ENV` picks where data goes ([ADR 0006](docs/adr/0006-test-and-prod-environments.md)). It defaults to `test`.

| `APP_ENV` | Local data | Candidate SERPs |
|---|---|---|
| `test` | `data/test/` | `resources/question_serps_test.jsonl` |
| `prod` | `data/prod/` | `resources/question_serps.jsonl` |

For real annotation, put `APP_ENV=prod` in `backend/.env`, or run once in prod:

```zsh
APP_ENV=prod uv run uvicorn main:app --reload
```

The startup log shows which environment is running (`APP_ENV=… · data: …`).

Planned work is tracked in [docs/planned-features.md](docs/planned-features.md).
