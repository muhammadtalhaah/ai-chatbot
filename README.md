# AI Workspace Chatbot Platform

Runnable skeleton for a multi-model AI workspace chatbot platform.

## Structure

- `frontend/` - React + Vite + TypeScript UI.
- `backend/` - FastAPI modular monolith.
- `infra/` - local services and MongoDB index scripts.
- `docs/` - architecture notes.

## Local Services

```bash
docker compose up -d
```

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Run checks:

```bash
cd backend
pytest
ruff check .
```

## Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Run checks:

```bash
cd frontend
npm run typecheck
npm run test
npm run build
```

## Dev Auth

The skeleton supports dev bearer tokens:

- `dev-basic`
- `dev-power`
- `dev-admin`
- `dev-quota-blocked`

The frontend dev login defaults to admin so every screen is visible during local development.

