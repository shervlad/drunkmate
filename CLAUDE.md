# DrunkMate

Tinder for drunks. Android app + FastAPI backend.

## Structure
- `backend/` — FastAPI, Python 3.11, Clean Architecture
- `mobile/` — React Native + Expo SDK 55, TypeScript
- `docker-compose.yml` — local PostgreSQL+PostGIS + Redis

## Running locally
```bash
docker compose up -d          # start DB + Redis
cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Use `~/miniconda3/bin/python`, not system python.

## Production
- API: https://drunkmate-api.fly.dev (Fly.io)
- DB: Supabase (PostgreSQL + PostGIS)
- Redis: Upstash
- Deploy: `cd backend && ~/.fly/bin/fly deploy`
